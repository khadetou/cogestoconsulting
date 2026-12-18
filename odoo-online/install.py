"""Install only Cogesto portal metadata via Odoo's ORM and external IDs."""

from pathlib import Path
import json
import sys
import xml.etree.ElementTree as ET

ROOT = Path("odoo-online").resolve()
LOCAL = "cogesto_online_local_20261214"
NS = "cogesto_online"
STATES = dict(
    brouillon="Brouillon",
    soumis="Transmis à Cogesto",
    en_revue="En revue",
    a_corriger="À corriger",
    valide="Validé",
)
MODELS = dict(
    plan="Business plan",
    draft="Contenu privé",
    version="Version",
    message="Échange",
    file="Justificatif",
    export="Document généré",
    diag="Auto-diagnostic",
    resource="Référentiel",
    share="Partager les liens",
    review="Répondre au client",
)


def install_bridge(a):
    # The existing Cogesto login layout is also used by signup and password reset.
    parent = a.rows("ir.ui.view", [("key", "=", "cogesto.storefront_login_session_bridge"),
        ("website_id", "=", False)], ["id", "arch_db"])
    assert len(parent) == 1 and "cogesto-storefront-handoff" in parent[0]["arch_db"]
    key = NS + ".login_only"
    existing = a.rows("ir.ui.view", [("key", "=", key)], ["id", "inherit_id"])
    vals = dict(name="Cogesto – Inscription et récupération du compte", key=key,
        type="qweb", inherit_id=parent[0]["id"], arch_db=(ROOT / "login-bridge.xml").read_text())
    if existing:
        assert len(existing) == 1 and existing[0]["inherit_id"][0] == parent[0]["id"]
        a.call("ir.ui.view","write",[[existing[0]["id"]],vals])
    else:
        print("Login layout",a.call("ir.ui.view","create",[vals]))


def install(a, live=False, sharing_only=False):
    site = "https://www.cogestoconsulting.com" if live else "http://127.0.0.1:3274"
    refs = {
        r["name"]: (r["model"], r["res_id"])
        for r in a.rows("ir.model.data", [("module", "=", NS)], ["name", "model", "res_id"])
    }

    def ref(key):
        if "." not in key:
            return refs[key][1]
        mod, name = key.split(".", 1)
        return a.rows("ir.model.data", [("module", "=", mod), ("name", "=", name)], ["res_id"])[0]["res_id"]

    def put_many(model, pairs, update=False):
        pending = []
        for key, vals in pairs:
            if key in refs:
                assert refs[key][0] == model
                if update:
                    a.call(model, "write", [[ref(key)], vals])
                continue
            pending.append((key, vals))
        if pending:
            ids = a.call(model, "create", [[v for k, v in pending]])
            assert len(ids) == len(pending)
            xml = []
            for (key, vals), rid in zip(pending, ids):
                refs[key] = (model, rid)
                xml.append(dict(module=NS, name=key, model=model, res_id=rid, noupdate=True))
            a.call("ir.model.data", "create", [xml])
            print(model, [k for k, v in pending], flush=True)

    def put(key, model, vals, update=True):
        put_many(model, [(key, vals)], update)
        return ref(key)

    def mid(name):
        return ref("model_" + name)

    def model(name):
        return "x_cg_" + name

    def groups(ids):
        return [(6, 0, ids)]

    if sharing_only:
        sys.path.insert(0, str(ROOT))
        from sharing.configure import configure
        return configure(a, live, put, put_many, ref, mid, groups)

    if not refs:
        assert not a.rows("ir.model", [("model", "in", [model(m) for m in MODELS])], ["id"])
        assert not a.rows("ir.actions.server", [("website_path", "like", "cogesto-")], ["id"])
    group = put("group_reviewer", "res.groups", dict(name="Cogesto — Conseiller business plans"), False)
    put_many(
        "ir.model",
        [
            (
                "model_" + k,
                dict(
                    model=model(k),
                    name="Cogesto · " + v,
                    state="manual",
                    transient=k in ("review", "share"),
                ),
            )
            for k, v in MODELS.items()
        ],
    )
    fields = []
    relations = []

    def field(m, name, label, kind="char", **kwargs):
        values = dict(
            name="x_" + name, field_description=label, ttype=kind, model_id=mid(m), state="manual", **kwargs
        )
        (relations if kind == "one2many" else fields).append(("field_" + m + "_" + name, values))

    def link(m, name, label, target):
        field(m, name, label, "many2one", relation=target, index=True)

    def options(choices):
        return [(0, 0, dict(value=k, name=v, sequence=i)) for i, (k, v) in enumerate(choices.items())]

    for m in ("plan", "diag", "file"):
        field(m, "active", "Actif", "boolean")
    for m in ("plan", "diag"):
        link(m, "owner_id", "Compte Odoo", "res.users")
    for m in ("version", "draft", "file", "message", "export", "review"):
        link(m, "plan_id", "Business plan", model("plan"))
        if m not in ("review", "draft"):
            field(
                "plan",
                m + "_ids",
                MODELS[m],
                "one2many",
                relation=model(m),
                relation_field="x_plan_id",
                readonly=True,
            )
    for m in ("diag", "draft", "resource"):
        field(m, "data", "Contenu", "text")
    for m in ("plan", "version"):
        field(m, "state", "Statut", "selection", selection_ids=options(STATES))
    link("draft", "diagnostic_id", "Diagnostic", model("diag"))
    link("plan", "partner_id", "Client", "res.partner")
    field("plan", "client_email", "E-mail du compte")
    field("plan", "client_company", "Entreprise")
    field("plan", "progress", "Avancement (%)", "integer")
    field("plan", "submitted_at", "Transmis le", "datetime")
    field("plan", "submission", "Dernière version transmise", "text")
    field("version", "submitted", "Transmis", "boolean")
    field("version", "description", "Contenu transmis", "text")
    field("version", "content", "Version enregistrée", "text")
    field("message", "status", "Changement de statut", "boolean")
    field("file", "data", "Télécharger", "binary")
    field("file", "size", "Taille", "integer")
    field("diag", "score", "Note sur 5", "float")
    field("diag", "summary", "Résultats", "text")
    field("diag", "contact_at", "Demande reçue le", "datetime")
    field("diag", "phone", "Téléphone")
    field("diag", "message", "Message", "text")
    field("review", "message", "Message visible par le client", "text")
    field(
        "review",
        "decision",
        "Décision",
        "selection",
        selection_ids=options(dict(keep="Conserver le statut actuel", **dict(list(STATES.items())[2:]))),
    )
    for key, label in [
        ("builder_url", "Business plan"),
        ("portal_url", "Espace client"),
        ("invitation", "Message"),
    ]:
        field("share", key, label, "text" if key == "invitation" else "char")
    put_many("ir.model.fields", fields)
    put_many("ir.model.fields", relations)
    fields = []
    for key, label, kind, attr in [
        ("generated_at", "Dernier export", "datetime", "create_date"),
        ("last_format", "Format", "char", "x_name"),
    ]:
        field(
            "plan",
            key,
            label,
            kind,
            store=False,
            readonly=True,
            depends="x_export_ids",
            compute=f"""for p in self:
    latest=p.x_export_ids.sorted('id',reverse=True)[:1]
    p['x_{key}']=latest.{attr} if latest else False""",
        )
    put_many("ir.model.fields", fields)
    rules = dict(
        plan="[('x_active','=',True)]",
        version="[('x_submitted','=',True),('x_plan_id.x_active','=',True)]",
        message="[('x_plan_id.x_submitted_at','!=',False),('x_plan_id.x_active','=',True)]",
        file="[('x_active','=',True),('x_plan_id.x_submitted_at','!=',False),('x_plan_id.x_active','=',True)]",
        diag="[('x_contact_at','!=',False),('x_active','=',True)]",
        export="[('x_plan_id.x_active','=',True)]",
    )
    put_many(
        "ir.rule",
        [
            ("rule_" + k, dict(name="Cogesto · " + MODELS[k], model_id=mid(k), domain_force=d))
            for k, d in rules.items()
        ],
    )
    put_many(
        "ir.model.access",
        [
            (
                "acl_" + k,
                dict(
                    name="Cogesto · " + MODELS[k],
                    model_id=mid(k),
                    group_id=group,
                    perm_read=True,
                    perm_create=k in ("review", "share"),
                    perm_write=k in ("review", "share"),
                    perm_unlink=False,
                ),
            )
            for k in list(rules) + ["review", "share"]
        ],
    )
    # Only Odoo settings administrators maintain the shared blank templates.
    put("acl_resource", "ir.model.access", dict(
        name="Cogesto · Maintenance des modèles vierges", model_id=mid("resource"),
        group_id=ref("base.group_system"), perm_read=True, perm_create=True,
        perm_write=True, perm_unlink=False), False)
    put_many(
        model("resource"),
        [
            ("resource_" + p.stem, dict(x_name=p.name, x_data=p.read_text()))
            for p in sorted((ROOT / "data").glob("*.json"))
        ],
        True,
    )
    prefix = f"""SITE={site!r}
HEADERS=[('Cache-Control','private, no-store'),('Vary','Origin'),('Access-Control-Allow-Origin',SITE),('Access-Control-Allow-Credentials','true')]
STATES={STATES!r}
"""
    public = [ref("base.group_" + name) for name in ("user", "public", "portal")]
    actions = []
    for name in ("session", "return", "builder", "api", "file"):
        if name in ("return", "builder"):
            path = "/espace-client" + ("/business-plan" if name == "builder" else "")
            code = "response=request.redirect(SITE+" + repr(path) + ",local=False)"
        else:
            code = (ROOT / (name + ".py")).read_text()
        actions.append(
            (
                "website_" + name,
                dict(
                    name="Cogesto · Portail · " + name,
                    model_id=mid("plan"),
                    state="code",
                    website_path="cogesto-" + name,
                    website_published=True,
                    code=prefix + code,
                    group_ids=groups(public),
                ),
            )
        )
    put_many("ir.actions.server", actions, True)
    code = """if not record or not env.user.has_group('cogesto_online.group_reviewer'):
    raise UserError('Accès réservé aux conseillers.')
plan=record.x_plan_id
plan.check_access('read')
if not plan.x_active or not plan.x_submitted_at:
    raise UserError('Le dossier doit être transmis.')
text=(record.x_message or '').strip()
decision=record.x_decision or 'keep'
if decision!='keep':
    plan.sudo().write({'x_state':decision})
    text=('Statut : '+STATES[decision]+'.\\n'+text).strip()
if not text:
    raise UserError('Saisissez un message ou choisissez un statut.')
env['x_cg_message'].sudo().create(dict(x_plan_id=plan.id,x_name=text,x_status=decision!='keep'))
action={'type':'ir.actions.act_window_close'}
"""
    put(
        "send_review",
        "ir.actions.server",
        dict(
            name="Publier dans l’espace client",
            state="code",
            model_id=mid("review"),
            group_ids=groups([group]),
            code="STATES=" + repr(STATES) + "\n" + code,
        ),
    )
    portal = site + "/espace-client"
    builder = portal + "/business-plan"
    invitation = f"Bonjour,\n\nPour créer ou reprendre votre business plan, ouvrez ce lien et connectez-vous à votre espace client Cogesto. Si vous n’avez pas encore de compte, créez-en un depuis la page de connexion.\n{builder}\n\nVous pourrez enregistrer votre travail et transmettre votre dossier à votre conseiller depuis « Suivi du dossier ».\n\nCogesto Consulting"
    put(
        "partner_action",
        "ir.actions.act_window",
        dict(
            name="Business plans du contact",
            res_model=model("plan"),
            view_mode="list,form",
            domain="[('x_partner_id','=',active_id)]",
        ),
    )
    for item in ET.parse(ROOT / "views.xml").getroot():
        key = item.get("id")
        if item.tag == "record":
            vals = {}
            for f in item:
                if f.get("name") == "arch":
                    arch = ET.tostring(f[0], encoding="unicode")
                    vals["arch_db"] = arch
                    if f[0].tag != "xpath":
                        vals["type"] = f[0].tag
                    for name, (_, rid) in refs.items():
                        vals["arch_db"] = vals["arch_db"].replace("%(" + name + ")d", str(rid))
                else:
                    vals[f.get("name")] = ref(f.get("ref")) if f.get("ref") else f.text
            if key == "share_action":
                vals["context"] = repr(
                    dict(
                        default_x_builder_url=builder,
                        default_x_portal_url=portal,
                        default_x_invitation=invitation,
                    )
                )
            if key == "review_action":
                vals["context"] = repr(dict(default_x_decision="keep"))
            put(key, item.get("model"), vals)
        elif item.tag == "menuitem":
            vals = dict(
                name=item.get("name"), sequence=int(item.get("sequence", "35")), group_ids=groups([group])
            )
            if item.get("parent"):
                vals.update(
                    parent_id=ref(item.get("parent")),
                    action="ir.actions.act_window," + str(ref(item.get("action"))),
                )
            put(key, "ir.ui.menu", vals)
        elif item.tag == "template":
            put(
                key,
                "ir.ui.view",
                dict(
                    name=item.get("name"),
                    type="qweb",
                    key=NS + "." + key,
                    inherit_id=ref(item.get("inherit_id")),
                    arch_db="<data>" + ET.tostring(item[0], encoding="unicode") + "</data>",
                ),
            )
    if live:
        assert a.uid == 2
        install_bridge(a)
        a.call("res.users", "write", [[a.uid], {"group_ids": [(4, group)]}])
    print("Portal ready", ref("plan_action"), ref("share_action"), group, flush=True)
    return ref("plan_action"), group


if "env" in globals():
    assert env.cr.dbname == LOCAL

    class Local:
        def rows(self, m, d, f):
            return env[m].sudo().search_read(d, f)

        def call(self, m, method, args):
            if method == "create":
                return env[m].sudo().create(args[0]).ids
            assert method == "write"
            return env[m].sudo().browse(args[0]).write(args[1])

    env["website"].sudo().search([]).write({"auth_signup_uninvited": "b2c"})
    menu, group_id = install(Local())
    if not Path("output/online-accounts.json").exists():
        exec(Path("scripts/espace-local-fixture.py").read_text())
    env.cr.commit()
elif __name__ == "__main__" and sys.argv[1:] == ["--apply-cogesto-online"]:
    sys.path.insert(0, str(ROOT.parents[1] / "MAILS_COGESTO_PACTES/ODOO_IMPLEMENTATION_20261005"))
    import odoo_api

    assert (
        odoo_api.URL == "https://erp.cogestoconsulting.com/jsonrpc" and odoo_api.DB == "cogesto-consulting"
    )
    a = odoo_api.API()
    assert a.uid == 2 and a.rows("res.users", [("id", "=", 2)], ["company_id"])[0]["company_id"][0] == 1
    install(a, True)
