# Source for an Odoo website action. Odoo checks CSRF for HTTP POSTs.
actor = request.session.uid
now = datetime.datetime.utcnow().replace(microsecond=0)


def clean(value, limit=160):
    return str(value or "").replace(chr(0), "").strip()[:limit]


def stamp(value):
    return str(value)[:19] if value else None


def invalid(message, status=400):
    return dict(ok=False, error=message, status=status)


def resource(name):
    return json.loads(env["x_cg_resource"].sudo().search([("x_name", "=", name)], limit=1).x_data)


def mean(values):
    return sum(values) / len(values)


def revision(plan):
    return str(plan.write_date)


def row(p):
    return dict(
        id=p.id,
        titre=p.x_name,
        user_id=actor,
        statut=p.x_state,
        is_template=0,
        avancement=p.x_progress,
        created_at=stamp(p.create_date),
        updated_at=stamp(p.write_date),
        revision=revision(p),
        submitted_at=stamp(p.x_submitted_at),
    )


def describe(content):
    labels = resource("labels.json")
    labels.update(
        {
            "subvL": "Intitulé de la subvention",
            "caNat": "Compte de ventes",
            "achNat": "Compte d’achats",
            "vr": "Valeur résiduelle",
            "inv": "Investissements",
            "ext": "Charges externes",
            "pers": "Personnel",
        }
    )
    columns = {"l": "Libellé", "c": "Compte", "m": "Montant", "d": "Durée", "n": "Effectif", "s": "Salaire"}
    lines = []
    for section in ("s", "fin"):
        if section == "fin":
            lines.append("PLAN FINANCIER")
        for key, value in content[section].items():
            if value in ("", [], None):
                continue
            if isinstance(value, list):
                items = []
                for item in value:
                    if isinstance(item, dict):
                        cells = []
                        for k, v in item.items():
                            cells.append(columns.get(k, k) + " : " + str(v))
                        items.append(" · ".join(cells))
                value = "\n".join(items)
            lines.append(labels.get(key, key) + "\n" + str(value))
    return "\n\n".join(lines)


def snapshot(plan, data, label, submitted=False):
    env["x_cg_version"].sudo().create(
        dict(
            x_plan_id=plan.id,
            x_name=label,
            x_state=plan.x_state,
            x_content=data,
            x_submitted=submitted,
            x_description=plan.x_submission if submitted else False,
        )
    )


def comment(plan, message, status=False):
    env["x_cg_message"].sudo().create(dict(x_plan_id=plan.id, x_name=message, x_status=status))


def owned(model, key):
    return model.search(
        [("id", "=", int(key)), ("x_owner_id", "=", actor), ("x_active", "=", True)], limit=1
    )


def valid(data):
    return isinstance(data, dict) and isinstance(data.get("s"), dict) and isinstance(data.get("fin"), dict)


def new_diagnostic(ref, body):
    profile, mode, lines = body["profil"], body["formule"], body["filieres"]
    if (
        profile not in ref["profils"]
        or mode not in ("s", "c")
        or not 1 <= len(lines) <= ref.get("max_filieres", 5)
    ):
        raise UserError("Sélectionnez une taille, une formule et une filière.")
    selected, labels = [], []
    for line in lines:
        branch = None
        for f in ref["filieres"]:
            if f["k"] == line["fil"]:
                branch = f
                break
        spec = line.get("spe") or ""
        item = {"fil": line["fil"], "spe": spec}
        if not branch or item in selected or (line["fil"] == "AUT" and len(lines) > 1):
            raise UserError("Filière non valide.")
        options = dict((s[0], s[1]) for s in branch["spe"])
        if (options or spec) and spec not in options:
            raise UserError("Spéculation non valide.")
        selected.append(item)
        labels.append(branch["n"] + (" · " + options[spec] if spec else ""))
    info = {}
    for key in ("nom", "secteur", "pays", "age", "region"):
        info[key] = clean(body["info"].get(key))
    return dict(
        profil=profile,
        formule=mode,
        filieres=selected,
        filiere_label=" + ".join(labels),
        info=info,
        answers={},
        proofs={},
        step=0,
        status="en_cours",
        scores=None,
        niveau=None,
    )


def questions(ref, data):
    p = data["profil"]
    branches = {x["fil"] for x in data["filieres"]}
    specs = {x["spe"] for x in data["filieres"] if x["spe"]}
    result = []
    for q in ref["questions"]:
        if (
            p in q["p"]
            and (data["formule"] == "c" or p in q["s"])
            and (not q["fil"] or branches.intersection(q["fil"]))
            and (not q["spe"] or specs.intersection(q["spe"]))
        ):
            result.append(q)
    return result


def score(ref, data):
    groups = {}
    for q in questions(ref, data):
        value = data["answers"].get(q["id"])
        if value is None:
            raise UserError("Répondez à toutes les questions.")
        if value == "na":
            continue
        key = "tech:" + q["fil"][0] if q["f"] == "tech" else q["f"]
        groups.setdefault(key, []).append((value, value if data["proofs"].get(q["id"]) else min(value, 2)))
    if not groups:
        raise UserError("Aucune réponse applicable.")
    names = {f["k"]: f["n"] for f in ref["fonctions"]}
    for f in ref["filieres"]:
        names["tech:" + f["k"]] = names["tech"] + " · " + f["n"].lower()
    totals, technical, rows = [], [], []
    for key, values in groups.items():
        declared, retained = map(mean, zip(*values))
        (technical if key.startswith("tech:") else totals).append(retained)
        rows.append(dict(k=key, n=names[key], declaree=round(declared, 2), retenue=round(retained, 2)))
    if technical:
        totals.append(mean(technical))
    total = round(mean(totals), 2)
    level = None
    for r in ref["niveaux"]:
        if total >= r[0]:
            level = r[1]
    return dict(score=total, scores=rows, niveau=level, status="termine", submitted_at=stamp(now))


def diag(op, b):
    model = env["x_cg_diag"].sudo()
    ref = resource("referentiel.json")

    def info(d):
        return dict(
            json.loads(d.x_data),
            id=d.id,
            user_id=actor,
            created_at=stamp(d.create_date),
            updated_at=stamp(d.write_date),
            contact_requested=int(bool(d.x_contact_at)),
            contact_msg=d.x_message or "",
            contact_tel=d.x_phone or "",
            contact_at=stamp(d.x_contact_at),
        )

    if op == "diag_list":
        return {
            "items": list(
                map(
                    info,
                    model.search(
                        [("x_owner_id", "=", actor), ("x_active", "=", True)],
                        order="write_date desc,id desc",
                    ),
                )
            )
        }
    if op == "diag_create":
        data = new_diagnostic(ref, b)
        d = model.create(
            dict(
                x_owner_id=actor,
                x_active=True,
                x_data=json.dumps(data),
                x_name=data["info"]["nom"] or "Mon entreprise",
            )
        )
        return {"id": d.id}
    d = owned(model, b["id"])
    if not d:
        return invalid("Dossier introuvable.", 404)
    data = json.loads(d.x_data)
    if op == "diag_get":
        return {"diag": info(d)}
    if op == "diag_reopen":
        data["status"] = "en_cours"
    elif op == "contact_request" and data["status"] == "termine":
        d.write(dict(x_contact_at=now, x_phone=clean(b["tel"], 40), x_message=clean(b["message"], 1500)))
        return {}
    elif data["status"] != "en_cours":
        return invalid("Ce diagnostic est déjà validé.", 409)
    elif op == "diag_save":
        ids = {q["id"] for q in questions(ref, data)}
        answers = {}
        proofs = {}
        for k in ids:
            v = b["answers"].get(k)
            if str(v) in ("1", "2", "3", "4", "5", "na"):
                answers[k] = v if v == "na" else int(v)
            if b["proofs"].get(k):
                proofs[k] = True
        data.update(dict(answers=answers, proofs=proofs, step=max(0, min(30, int(b["step"])))))
    elif op == "diag_submit":
        data.update(score(ref, data))
        d.write(
            dict(
                x_score=data["score"],
                x_summary="\n".join(r["n"] + " : " + str(r["retenue"]) + " / 5" for r in data["scores"]),
            )
        )
    elif op == "diag_delete":
        d.write({"x_active": False})
        return {}
    else:
        return invalid("Opération indisponible.")
    d.write({"x_data": json.dumps(data)})
    return {}


def plans(op, b):
    model = env["x_cg_plan"].sudo()
    drafts = env["x_cg_draft"].sudo()
    if op == "plans":
        if b.get("scope") == "templates":
            return {
                "plans": [dict(id=i, titre=t["name"]) for i, t in enumerate(resource("modeles.json"), 1)]
            }
        return {
            "plans": [
                row(p)
                for p in model.search(
                    [("x_owner_id", "=", actor), ("x_active", "=", True)], order="write_date desc,id desc"
                )
            ]
        }
    if op == "plan_create":
        data = b.get("data", {"s": {}, "fin": {}})
        name = clean(b.get("titre")) or "Nouveau business plan"
        if b.get("from"):
            i = int(b["from"]) - 1
            templates = resource("modeles.json")
            if not 0 <= i < len(templates):
                return invalid("Modèle introuvable.")
            data = templates[i]
            name = "Copie de " + data["name"]
        if not valid(data):
            return invalid("Business plan invalide.")
        diagnostic = owned(env["x_cg_diag"].sudo(), b["diag_id"]) if b.get("diag_id") else False
        if b.get("diag_id") and not diagnostic:
            return invalid("Diagnostic introuvable.", 404)
        u = request.env.user
        p = model.create(
            dict(
                x_name=name,
                x_owner_id=actor,
                x_partner_id=u.partner_id.id,
                x_client_email=u.login,
                x_client_company=u.partner_id.commercial_company_name,
                x_state="brouillon",
                x_active=True,
            )
        )
        content = json.dumps(dict(s=data["s"], fin=data["fin"]))
        drafts.create(
            dict(
                x_name=str(p.id),
                x_plan_id=p.id,
                x_data=content,
                x_diagnostic_id=diagnostic and diagnostic.id,
            )
        )
        snapshot(p, content, "Création")
        return {"id": p.id}
    p = owned(model, b["id"])
    if not p:
        return invalid("Dossier introuvable.", 404)
    if op == "plan_export":
        fmt = b.get("format")
        if fmt not in ("pdf", "docx", "doc", "xls", "xlsx", "pptx", "html", "json"):
            return invalid("Format inconnu.")
        env["x_cg_export"].sudo().create(dict(x_plan_id=p.id, x_name=fmt.upper()))
        return {}
    draft = drafts.search([("x_plan_id", "=", p.id)], limit=1)
    if op == "plan":
        return {"plan": dict(row(p), data=json.loads(draft.x_data))}
    if op in ("plan_save", "plan_submit", "plan_rename", "version_restore", "plan_delete") and b.get(
        "base"
    ) != revision(p):
        return invalid("Le dossier a changé. Rechargez-le avant de poursuivre.", 409)
    if op == "plan_save":
        if not valid(b["data"]):
            return invalid("Business plan invalide.")
        content = json.dumps(dict(s=b["data"]["s"], fin=b["data"]["fin"]))
        draft.write({"x_data": content})
        p.write(
            dict(
                x_name=clean(b.get("titre")) or p.x_name, x_progress=min(100, max(0, int(b["avancement"])))
            )
        )
        last = p.x_version_ids.sorted("id", reverse=True)[:1]
        if b.get("note") or not last or last.create_date < now - datetime.timedelta(minutes=30):
            snapshot(p, content, clean(b.get("note")) or "Enregistrement automatique")
    elif op == "plan_rename":
        p.write({"x_name": clean(b["titre"]) or p.x_name})
    elif op == "plan_delete":
        if p.x_state not in ("brouillon", "a_corriger"):
            return invalid("Ce plan est déjà transmis.", 409)
        p.write({"x_active": False})
    elif op == "plan_submit":
        if p.x_state not in ("brouillon", "a_corriger", "valide"):
            return invalid("Ce plan est déjà en cours de traitement.", 409)
        p.write(dict(x_state="soumis", x_submitted_at=now, x_submission=describe(json.loads(draft.x_data))))
        snapshot(p, draft.x_data, "Transmission à Cogesto", True)
        comment(p, ("Business plan transmis à Cogesto.\n" + clean(b.get("message"), 4000)).strip(), True)
    elif op == "versions":
        return {
            "versions": [
                dict(
                    id=v.id,
                    statut=v.x_state,
                    note=v.x_name,
                    created_at=stamp(v.create_date),
                    auteur=v.create_uid.name,
                )
                for v in p.x_version_ids.sorted("id", reverse=True)
            ]
        }
    elif op == "version_restore":
        v = p.x_version_ids.filtered(lambda item, key=int(b["version_id"]): item.id == key)
        if not v:
            return invalid("Version introuvable.", 404)
        snapshot(p, draft.x_data, "Avant restauration")
        draft.write({"x_data": v.x_content})
        p.write({"x_name": p.x_name})
        snapshot(p, draft.x_data, "Restauration")
    elif op == "comment":
        message = clean(b["message"], 4000)
        if not message:
            return invalid("Message vide.")
        comment(p, message)
    elif op == "comments":
        return {
            "comments": [
                dict(
                    id=c.id,
                    message=c.x_name,
                    kind="statut" if c.x_status else "message",
                    created_at=stamp(c.create_date),
                    auteur=c.create_uid.name,
                    role="user" if c.create_uid.id == actor else "admin",
                )
                for c in p.x_message_ids.sorted("id")
            ]
        }
    elif op == "attachments":
        return {
            "attachments": [
                dict(
                    id=f.id,
                    filename=f.x_name,
                    size=f.x_size,
                    auteur=f.create_uid.name,
                    created_at=stamp(f.create_date),
                )
                for f in p.x_file_ids
                if f.x_active
            ]
        }
    elif op == "attach":
        upload = request.httprequest.files.get("file")
        name = clean(upload.filename) if upload else ""
        if (
            "." not in name
            or name.split(".")[-1].lower()
            not in "pdf doc docx xls xlsx ppt pptx csv txt png jpg jpeg odt ods odp json".split()
        ):
            return invalid("Format de fichier non accepté.")
        data = upload.read(2097153)
        if not data or len(data) > 2097152:
            return invalid("Fichier vide ou supérieur à 2 Mo.")
        safe = "".join(
            c if c in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_ .()-" else "_"
            for c in name
        )
        env["x_cg_file"].sudo().create(
            dict(x_plan_id=p.id, x_name=safe, x_size=len(data), x_data=b64encode(data), x_active=True)
        )
    elif op == "attach_delete":
        f = p.x_file_ids.filtered(
            lambda item, key=int(b["att"]): item.id == key and item.create_uid.id == actor
        )
        if not f:
            return invalid("Fichier introuvable.", 404)
        f.write({"x_active": False})
    else:
        return invalid("Opération indisponible.", 404)
    return dict(revision=revision(p), updated_at=stamp(p.write_date))


if not actor:
    result = invalid("Votre session a expiré.", 401)
elif request.httprequest.method != "POST" or request.httprequest.headers.get("Origin") != SITE:
    result = invalid("Origine refusée.", 403)
else:
    op = request.params.get("action", "")
    raw = request.params.get("payload", "{}")
    if len(raw) > 1500000:
        result = invalid("Dossier trop volumineux.")
    else:
        body = json.loads(raw)
        result = diag(op, body) if op.startswith("diag_") or op == "contact_request" else plans(op, body)
status = result.pop("status", 200)
response = request.make_json_response(dict(result, ok=status == 200), status=status, headers=HEADERS)
