if not record or not env.user.has_group("cogesto_online.group_reviewer"):
    raise UserError("Accès réservé aux conseillers.")
record.check_access("read")
plan = record.x_plan_id
version = record.x_version_id
dossier = record.x_dossier_id
for item in (plan, version, dossier):
    if not item:
        raise UserError("Sélectionnez un dossier et une version transmise.")
    item.check_access("read")
if not plan.x_active or not plan.x_submitted_at or not version.x_submitted or version.x_plan_id != plan:
    raise UserError("La version doit avoir été transmise par ce client.")
latest = env["x_cg_version"].search(
    [("x_plan_id", "=", plan.id), ("x_submitted", "=", True)], order="id desc", limit=1
)
if latest != version:
    raise UserError("Une nouvelle version est disponible. Rouvrez le business plan.")
if version.x_pactes_link_id:
    raise UserError("Cette version est déjà rattachée à PACTES.")
benef = dossier.x_studio_beneficiaire_id
if not dossier.x_active or not benef or not benef.x_active:
    raise UserError("Choisissez un dossier actif avec un bénéficiaire actif.")
benef.check_access("read")
reason = (record.x_reason or "").strip()
if benef.x_studio_partner_id != plan.x_partner_id and (not record.x_other or not reason):
    raise UserError("Les contacts diffèrent. Vérifiez le bénéficiaire et justifiez le rapprochement.")
# The PACTES user must already have permission to create deliverables.
doc = (
    env["x_pactes_livrable"]
    .with_context({})
    .create(
        {
            "x_name": "Business plan · " + str(plan.id) + " · version " + str(version.id),
            "x_active": True,
            "x_studio_type": "Business plan",
            "x_studio_statut": "Brouillon",
            "x_studio_dossier_id": dossier.id,
            "x_studio_beneficiaire_id": benef.id,
            "x_studio_date": version.create_date.date(),
            "x_studio_version": str(version.id),
            "x_studio_commentaire": "Version transmise dans l’espace client Cogesto. Consultation réservée aux conseillers habilités.",
        }
    )
)
link = (
    env["x_cg_link"]
    .sudo()
    .with_context({})
    .create(
        {
            "x_name": doc.x_name,
            "x_plan_id": plan.id,
            "x_version_id": version.id,
            "x_dossier_id": dossier.id,
            "x_beneficiary_id": benef.id,
            "x_deliverable_id": doc.id,
            "x_reason": reason if record.x_other else False,
        }
    )
)
version.sudo().write({"x_pactes_link_id": link.id})
action = dict(
    type="ir.actions.act_window",
    name="Business plan rattaché",
    res_model="x_cg_link",
    res_id=link.id,
    views=[(False, "form")],
    target="current",
)
