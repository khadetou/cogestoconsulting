if not record or not env.user.has_group("cogesto_online.group_reviewer"):
    raise UserError("Accès réservé aux conseillers.")
record.check_access("read")
if not record.x_active or not record.x_submitted_at:
    raise UserError("Le client doit d’abord transmettre son business plan.")
version = env["x_cg_version"].search(
    [("x_plan_id", "=", record.id), ("x_submitted", "=", True)], order="id desc", limit=1
)
if not version:
    raise UserError("Aucune version transmise.")
if version.x_pactes_link_id:
    raise UserError("Cette version est déjà rattachée. Consultez l’onglet PACTES du business plan.")
action = dict(
    type="ir.actions.act_window",
    name="Rattacher à PACTES",
    res_model="x_cg_match",
    views=[(False, "form")],
    target="new",
    context=dict(default_x_plan_id=record.id, default_x_version_id=version.id),
)
