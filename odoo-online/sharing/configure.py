"""Add email delivery and version-specific PACTES links without updating client data."""

import ast
from html import escape
import xml.etree.ElementTree as ET
from pathlib import Path

HERE = Path("odoo-online/sharing")


def configure(a, live, put, put_many, ref, mid, groups):
    group = ref("group_reviewer")
    models = {
        r["model"]: r["id"]
        for r in a.rows(
            "ir.model",
            [
                (
                    "model",
                    "in",
                    ["x_pactes_dossier", "x_pactes_beneficiaire", "x_pactes_cohorte", "x_pactes_livrable"],
                )
            ],
            ["model"],
        )
    }
    assert len(models) == 4
    share = a.rows("ir.actions.act_window", [("id", "=", ref("share_action"))], ["context"])[0]
    defaults = ast.literal_eval(share["context"])
    url = defaults["default_x_builder_url"]
    assert (
        url
        == ("https://www.cogestoconsulting.com" if live else "http://127.0.0.1:3274")
        + "/espace-client/business-plan"
    )
    message = defaults["default_x_invitation"]
    assert message.count(url) == 1
    subject = "Votre espace Cogesto – Créer ou reprendre votre business plan"
    html = (
        "<p>"
        + escape(message)
        .replace(escape(url), '<a href="' + url + '">' + url + "</a>")
        .replace("\n\n", "</p><p>")
        .replace("\n", "<br/>")
        + "</p>"
    )
    put_many(
        "ir.model",
        [
            (
                "model_match",
                dict(
                    name="Cogesto · Choisir un dossier PACTES",
                    model="x_cg_match",
                    transient=True,
                    state="manual",
                ),
            ),
            ("model_link", dict(name="Cogesto · Business plan PACTES", model="x_cg_link", state="manual")),
        ],
    )
    fields = []

    def add(m, k, label, t="char", relation=None, related=None, **kw):
        if relation:
            kw.update(relation=relation)
        if related:
            kw.update(related=related, readonly=True, store=False)
        fields.append(
            (
                "field_" + m + "_" + k,
                dict(
                    name="x_" + k, field_description=label, ttype=t, model_id=mid(m), state="manual", **kw
                ),
            )
        )

    add("share", "recipient_id", "Contact", "many2one", "res.partner")
    add("share", "address", "E-mail du destinataire")
    add("share", "queued", "Mis en file", "boolean")
    for m in ("match", "link"):
        add(m, "plan_id", "Business plan", "many2one", "x_cg_plan", index=True)
        add(m, "version_id", "Version transmise", "many2one", "x_cg_version", index=True)
        add(m, "dossier_id", "Dossier PACTES", "many2one", "x_pactes_dossier", index=True)
        add(m, "reason", "Justificatif du rapprochement", "text")
    add("link", "beneficiary_id", "Bénéficiaire", "many2one", "x_pactes_beneficiaire", index=True)
    add("link", "deliverable_id", "Livrable PACTES", "many2one", "x_pactes_livrable", index=True)
    add("match", "other", "Afficher les autres contacts", "boolean")
    add("version", "pactes_link_id", "Rattachement PACTES", "many2one", "x_cg_link")
    put_many("ir.model.fields", fields)
    fields = []
    add("share", "recipient_email", "E-mail du contact", related="x_recipient_id.email")
    add("match", "client_id", "Client", "many2one", "res.partner", "x_plan_id.x_partner_id")
    add("match", "client_email", "E-mail du compte", related="x_plan_id.x_client_email")
    add(
        "match",
        "beneficiary_id",
        "Bénéficiaire",
        "many2one",
        "x_pactes_beneficiaire",
        "x_dossier_id.x_studio_beneficiaire_id",
    )
    add("match", "cohort_id", "Cohorte", "many2one", "x_pactes_cohorte", "x_dossier_id.x_studio_cohorte_id")
    add(
        "match",
        "contact_id",
        "Contact PACTES",
        "many2one",
        "res.partner",
        "x_dossier_id.x_studio_beneficiaire_id.x_studio_partner_id",
    )
    add(
        "plan",
        "pactes_ids",
        "Rattachements à PACTES",
        "one2many",
        "x_cg_link",
        relation_field="x_plan_id",
        readonly=True,
    )
    add("link", "snapshot", "Version transmise", "text", related="x_version_id.x_description")
    for m in ("link", "match"):
        add(m, "transmitted", "Transmis le", "datetime", related="x_version_id.create_date")
    put_many("ir.model.fields", fields)
    put_many(
        "ir.model.access",
        [
            (
                "acl_" + m,
                dict(
                    name="Cogesto · Rattachement " + m,
                    model_id=mid(m),
                    group_id=group,
                    perm_read=True,
                    perm_create=m == "match",
                    perm_write=m == "match",
                    perm_unlink=False,
                ),
            )
            for m in ("link", "match")
        ],
    )
    put(
        "rule_link",
        "ir.rule",
        dict(
            name="Versions transmises à PACTES",
            model_id=mid("link"),
            domain_force="[('x_version_id.x_submitted','=',True),('x_plan_id.x_active','=',True)]",
        ),
        False,
    )
    for k, label, model, filename in [
        ("email_send", "Envoyer le lien du business plan", "share", "email"),
        ("link_open", "Rattacher à PACTES", "plan", "open"),
        ("link_confirm", "Créer le livrable PACTES", "match", "link"),
    ]:
        code = (HERE / (filename + ".py")).read_text()
        if filename == "email":
            code = f"SUBJECT={subject!r}\nBODY={html!r}\n" + code
        put(
            k,
            "ir.actions.server",
            dict(name=label, code=code, state="code", group_ids=groups([group]), model_id=mid(model)),
        )
    for key in ("dossier", "beneficiary", "deliverable"):
        put(
            "for_" + key,
            "ir.actions.act_window",
            dict(
                name="Business plans rattachés à PACTES",
                res_model="x_cg_link",
                view_mode="list,form",
                domain="[('x_" + key + "_id','=',active_id)]",
            ),
        )
    for item in ET.parse(HERE / "views.xml").getroot():
        key = item.get("key")
        model = item.get("model")
        arch = ET.tostring(item[0], encoding="unicode")
        for token in (
            "email_send",
            "link_open",
            "link_confirm",
            "share_action",
            "for_dossier",
            "for_beneficiary",
            "for_deliverable",
        ):
            arch = arch.replace("%(" + token + ")d", str(ref(token)))
        vals = dict(name=item.get("name"), model=model, arch_db=arch)
        if item.get("parent"):
            vals.update(inherit_id=ref(item.get("parent")), priority=1100)
        elif model in models:
            view = a.call(model, "get_view", [], dict(view_type="form"))
            assert ("button_box" if model != "x_pactes_livrable" else "<header") in view["arch"]
            vals.update(inherit_id=view["id"], priority=1100)
        else:
            vals["type"] = item[0].tag
        put(key, "ir.ui.view", vals)
    print("Sharing ready", ref("email_send"), ref("link_open"), ref("link_confirm"), flush=True)
