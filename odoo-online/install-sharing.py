"""Install only the invitation and PACTES extension, after the portal."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path("odoo-online").resolve()))
from install import install, ROOT, LOCAL

if "env" in globals():
    assert env.cr.dbname == LOCAL

    class Sandbox:
        def rows(self, m, d, f):
            return env[m].sudo().search_read(d, f)

        def call(self, m, method, args=None, kwargs=None):
            obj = env[m].sudo()
            if method == "create":
                return obj.create(args[0]).ids
            if method == "get_view":
                return obj.get_view(**kwargs)
            assert method == "write"
            return obj.browse(args[0]).write(args[1])

    exec((ROOT / "sharing/fixture.py").read_text())
    install(Sandbox(), sharing_only=True)
    env.cr.commit()
    env.registry.signal_changes()
elif __name__ == "__main__" and sys.argv[1:] == ["--apply-cogesto-online"]:
    sys.path.insert(0, str(ROOT.parents[1] / "MAILS_COGESTO_PACTES/ODOO_IMPLEMENTATION_20261005"))
    import odoo_api

    assert (
        odoo_api.URL == "https://erp.cogestoconsulting.com/jsonrpc" and odoo_api.DB == "cogesto-consulting"
    )
    a = odoo_api.API()
    assert a.uid == 2 and a.rows("res.users", [("id", "=", 2)], ["company_id"])[0]["company_id"][0] == 1
    install(a, live=True, sharing_only=True)
