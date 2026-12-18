doc = False
key = request.params.get("id", "")
if request.session.uid and key.isdigit() and len(key) < 11:
    doc = (
        env["x_cg_file"]
        .sudo()
        .search(
            [
                ("id", "=", int(key)),
                ("x_active", "=", True),
                ("x_plan_id.x_active", "=", True),
                ("x_plan_id.x_owner_id", "=", request.session.uid),
            ],
            limit=1,
        )
    )
if doc:
    response = request.make_response(
        b64decode(doc.x_data),
        headers=HEADERS
        + [
            ("Content-Disposition", 'attachment; filename="' + doc.x_name + '"'),
            ("Content-Type", "application/octet-stream"),
            ("X-Content-Type-Options", "nosniff"),
        ],
    )
else:
    response = request.make_json_response({"error": "Fichier introuvable."}, status=404, headers=HEADERS)
