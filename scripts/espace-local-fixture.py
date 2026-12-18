"""Load once through the Odoo shell in the isolated, loopback-only test DB."""

import json
from pathlib import Path
import secrets

if env.cr.dbname != "cogesto_online_local_20261214":
    raise RuntimeError("Base de test locale requise.")

target = Path("output/online-accounts.json")
target.parent.mkdir(exist_ok=True)
if target.exists():
    raise RuntimeError("Les comptes de test ont déjà été créés.")

params = env["ir.config_parameter"].sudo()
params.set_param("auth_signup.invitation_scope", "b2c")
params.set_param("web.base.url", "http://127.0.0.1:8078")
accounts = {"menu": menu}
users = env["res.users"].with_context(
    no_reset_password=True, mail_create_nosubscribe=True, tracking_disable=True
)
for key, name, group in [
    ("client", "Awa Diouf", "base.group_portal"),
    ("other", "Autre client", "base.group_portal"),
    ("advisor", "Conseiller Cogesto", "base.group_user"),
]:
    login = key + "@example.invalid"
    groups = env.ref(group)
    if key == "advisor":
        groups |= env["res.groups"].browse(group_id)
    accounts[key] = {"login": login, "password": secrets.token_urlsafe(18)}
    users.create({**accounts[key], "name": name, "email": login, "group_ids": [(6, 0, groups.ids)]})

target.touch(mode=0o600, exist_ok=False)
target.write_text(json.dumps(accounts))
env.cr.commit()
