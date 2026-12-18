# Synthetic local PACTES data. No production records or mail transport.
assert env.cr.dbname == "cogesto_online_local_20261214"
if not env["ir.model"].search_count([("model", "=", "x_pactes_dossier")]):
    models = {}
    for key in ["cohorte", "beneficiaire", "dossier", "livrable"]:
        model = "x_pactes_" + key
        m = env["ir.model"].create(dict(name="Recette " + key, model=model, state="manual"))
        models[key] = m.id
        env["ir.model.access"].create(
            dict(
                name="Recette " + key,
                model_id=m.id,
                group_id=env.ref("base.group_user").id,
                perm_read=True,
                perm_create=True,
                perm_write=False,
                perm_unlink=False,
            )
        )
    fields = []

    def field(m, key, kind="char", relation=None):
        f = dict(name="x_" + key, ttype=kind, field_description=key, model_id=models[m], state="manual")
        if relation:
            f["relation"] = relation
        fields.append(f)

    for m in models:
        field(m, "active", "boolean")
    field("beneficiaire", "studio_partner_id", "many2one", "res.partner")
    field("dossier", "studio_cohorte_id", "many2one", "x_pactes_cohorte")
    for m in ["dossier", "livrable"]:
        field(m, "studio_beneficiaire_id", "many2one", "x_pactes_beneficiaire")
    field("livrable", "studio_dossier_id", "many2one", "x_pactes_dossier")
    for key in ["statut", "version", "type", "commentaire", "date"]:
        field("livrable", "studio_" + key, "date" if key == "date" else "char")
    env["ir.model.fields"].create(fields)
    for m in ["beneficiaire", "dossier", "livrable"]:
        extra = {
            "dossier": "",
            "beneficiaire": '<field name="x_studio_partner_id"/>',
            "livrable": '<field name="x_studio_type"/><field name="x_studio_dossier_id"/>',
        }[m]
        env["ir.ui.view"].create(
            dict(
                name="Recette " + m,
                model="x_pactes_" + m,
                type="form",
                arch_db='<form><header/><sheet><div class="oe_button_box" name="button_box"/><group><field name="x_name"/>'
                + extra
                + "</group></sheet></form>",
            )
        )
    cohort = env["x_pactes_cohorte"].create(dict(x_name="Cohorte recette", x_active=True))
    for name, email in [
        ("Awa Diouf", "client@example.invalid"),
        ("Autre bénéficiaire", "other@example.invalid"),
    ]:
        partner = env["res.users"].search([("login", "=", email)]).partner_id
        b = env["x_pactes_beneficiaire"].create(
            dict(x_name=name, x_active=True, x_studio_partner_id=partner.id)
        )
        for n in [1, 2]:
            env["x_pactes_dossier"].create(
                dict(
                    x_name=name + " / Dossier " + str(n),
                    x_studio_beneficiaire_id=b.id,
                    x_active=True,
                    x_studio_cohorte_id=cohort.id,
                )
            )

if not env["ir.mail_server"].search([]):
    env["ir.mail_server"].create(
        dict(
            name="Recette locale uniquement",
            smtp_host="127.0.0.1",
            smtp_port=18265,
            smtp_encryption="none",
            smtp_authentication="login",
        )
    )
servers = env["ir.mail_server"].search([])
assert len(servers) == 1 and servers.smtp_host == "127.0.0.1" and servers.smtp_port == 18265
