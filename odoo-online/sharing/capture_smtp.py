"""Local-only test mailbox. Run with macOS Python 3.9. Never relays email."""

import smtpd, asyncore, email, email.policy
from pathlib import Path


class Capture(smtpd.SMTPServer):
    def process_message(self, peer, sender, recipients, data, **kw):
        if recipients != ["client@example.invalid"]:
            return "550 Local test address only"
        msg = email.message_from_bytes(data, policy=email.policy.default)
        part = msg.get_body(preferencelist=("html",))
        body = part.get_content() if part else ""
        assert (
            "business plan" in str(msg["Subject"]).lower()
            and "http://127.0.0.1:3274/espace-client/business-plan" in body
        )
        assert not msg["Cc"] and not msg["Bcc"] and not list(msg.iter_attachments())
        print("Captured one invitation with correct link, no CC, no attachments", flush=True)
        Path("output/recette-cogesto.eml").write_bytes(data)


Capture(("127.0.0.1", 18265), None)
asyncore.loop()
