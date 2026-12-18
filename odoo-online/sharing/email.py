# Odoo server action. The installer supplies the canonical subject and HTML.
if not record or not env.user.has_group("cogesto_online.group_reviewer"):
    raise UserError("Accès réservé aux conseillers.")
record.check_access("write")
if record.create_uid != env.user or record.x_queued:
    raise UserError("Cette invitation n’est plus disponible. Ouvrez une nouvelle invitation.")
partner = record.x_recipient_id
if partner:
    partner.check_access("read")
address = ((partner.email if partner else record.x_address) or "").strip()
parts = address.split("@")
valid = len(parts) == 2 and len(address) <= 254 and parts[0] and "." in parts[1]
if valid:
    valid = not (parts[0].startswith(".") or parts[0].endswith(".") or ".." in address)
    for char in parts[0]:
        if not char.isalnum() and char not in "._%+-'":
            valid = False
    for label in parts[1].split("."):
        if (
            not label
            or len(label) > 63
            or label.startswith("-")
            or label.endswith("-")
            or not label.replace("-", "").isalnum()
        ):
            valid = False
if not valid:
    raise UserError(
        "Renseignez une seule adresse e-mail valide. Si le contact n’a pas d’adresse, retirez-le puis saisissez l’e-mail du client."
    )
if not env.user.email:
    raise UserError("Renseignez votre adresse d’expéditeur dans vos préférences Odoo.")
# No partner followers, CC, attachments, magic links or client-specific content.
record.write({"x_queued": True})
mail = env["mail.mail"].sudo().with_context({}).create(
    {
        "email_from": env.user.email_formatted,
        "author_id": env.user.partner_id.id,
        "email_to": address,
        "subject": SUBJECT,
        "body_html": BODY,
        "auto_delete": False,
        "state": "outgoing",
    }
)
mail.send_after_commit()
action = {
    "type": "ir.actions.client",
    "tag": "display_notification",
    "params": {
        "title": "Invitation en attente d’envoi",
        "message": "Odoo a mis en file d’envoi le message pour " + address + ".",
        "type": "success",
        "sticky": False,
        "next": {"type": "ir.actions.act_window_close"},
    },
}
