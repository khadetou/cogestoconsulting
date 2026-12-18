# Odoo Online website action. Only the canonical storefront can read the response.
profile = None
if request.session.uid:
    u = request.env.user
    p = u.partner_id
    names = u.name.partition(" ")
    profile = dict(
        id=u.id,
        name=u.name,
        prenom=names[0],
        nom=names[2],
        email=u.login,
        entreprise=p.parent_id.name or p.company_name or "",
        tel=p.phone or "",
        fonction=p.function or "",
        pays=p.country_id.name or "",
        role="user",
        internal=u.has_group("base.group_user"),
    )
response = request.make_json_response(
    dict(
        user=profile,
        csrf=request.csrf_token(),
        inscription=request.website.sudo().auth_signup_uninvited == "b2c",
        statuts=STATES,
        max_upload=2097152,
    ),
    headers=HEADERS,
)
