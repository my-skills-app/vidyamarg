# Vidya Marg — Website Lead API

Website / landing page se leads CRM me bhejne ke liye ye public API use karo.

## Endpoint

```
POST https://crm.vidyamarg.com/api/leads/submit
Content-Type: application/json
```

- **Auth:** nahi chahiye
- **CORS:** open (`*`) — kisi bhi domain se call ho sakta hai
- Schema / example: `GET https://crm.vidyamarg.com/api/leads/submit`

---

## Fields

| Field | Required | Type | CRM mapping | Missing value |
|-------|----------|------|-------------|---------------|
| `name` | No | string | `studentName` | `"Website Lead <phone>"` |
| `email` | No | string | `email` | `""` / null |
| `phone` | **Yes\*** | string | `phone` (last 10 digits) | — |
| `whatsapp` | **Yes\*** | string | `whatsapp` | phone se copy |
| `course` | No | string | `interestedCourse` | `"To be confirmed"` |
| `university` | No | string | `preferredUniversity` | `"To be confirmed"` |
| `mode` | No | `online` / `regular` / `distance` | `mode` | `"Online"` |
| `state` | No | string | `state` | `""` |
| `qus` | No | string | `qualification` (+ note) | `""` |
| `others` | No | string | notes + `customVariables.others` | `""` |

\* **Kam se kam `phone` YA `whatsapp` me 10-digit number hona chahiye.**  
Baaki fields skip / `null` / `""` bhej sakte ho — API crash nahi karegi.

Aliases (optional):

- name → `studentName`, `full_name`
- phone → `mobile`, `contact`
- whatsapp → `whatsapp_no`, `whatsapp_number`, `wa`
- course → `interestedCourse`
- university → `preferredUniversity`
- qus → `qualification`, `question`, `questions`
- others → `other`, `message`, `remarks`, `notes`

---

## Example request (saari fields)

```bash
curl -X POST https://crm.vidyamarg.com/api/leads/submit \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Amit Kumar",
    "email": "amit@example.com",
    "phone": "9876543210",
    "whatsapp": "9876543210",
    "course": "MBA",
    "university": "Amity University Online",
    "mode": "online",
    "state": "Bihar",
    "qus": "Graduation completed 2024",
    "others": "Need EMI options"
  }'
```

## Example request (sirf zaroori + kuch empty)

```json
{
  "name": "Priya",
  "phone": "9123456789",
  "email": null,
  "whatsapp": "",
  "course": null,
  "university": null,
  "mode": null,
  "state": "Delhi",
  "qus": null,
  "others": null
}
```

## Success response

```json
{
  "status": "success",
  "leadId": "VM01C260007",
  "created": true,
  "data": {
    "name": "Amit Kumar",
    "email": "amit@example.com",
    "phone": "9876543210",
    "whatsapp": "9876543210",
    "course": "MBA",
    "university": "Amity University Online",
    "mode": "Online",
    "state": "Bihar",
    "qus": "Graduation completed 2024",
    "others": "Need EMI options"
  },
  "message": "Enquiry received. Our counsellor will contact you shortly."
}
```

Agar same phone pe dobara form aaye → `created: false` (lead update / activity add), duplicate lead nahi banega.

## Error (phone missing)

```json
{
  "error": "A valid 10-digit phone or whatsapp number is required.",
  "code": "INVALID_PHONE"
}
```

---

## Website pe integrate (HTML form)

```html
<form id="vm-lead-form">
  <input name="name" placeholder="Name" />
  <input name="email" type="email" placeholder="Email" />
  <input name="phone" required placeholder="Phone" />
  <input name="whatsapp" placeholder="WhatsApp" />
  <input name="course" placeholder="Course" />
  <input name="university" placeholder="University" />
  <select name="mode">
    <option value="online">Online</option>
    <option value="regular">Regular</option>
    <option value="distance">Distance</option>
  </select>
  <input name="state" placeholder="State" />
  <input name="qus" placeholder="Qualification / Question" />
  <textarea name="others" placeholder="Others"></textarea>
  <button type="submit">Submit</button>
</form>

<script>
document.getElementById('vm-lead-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const payload = Object.fromEntries(fd.entries());
  // empty strings → null (optional)
  for (const k of Object.keys(payload)) {
    if (payload[k] === '') payload[k] = null;
  }
  const res = await fetch('https://crm.vidyamarg.com/api/leads/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  alert(data.message || data.error);
});
</script>
```

## Website pe integrate (JavaScript / fetch)

```js
async function sendLeadToCrm(form) {
  const res = await fetch('https://crm.vidyamarg.com/api/leads/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: form.name || null,
      email: form.email || null,
      phone: form.phone || null,
      whatsapp: form.whatsapp || null,
      course: form.course || null,
      university: form.university || null,
      mode: form.mode || null, // online | regular | distance
      state: form.state || null,
      qus: form.qus || null,
      others: form.others || null,
      source: 'Website',
    }),
  });
  return res.json();
}
```

## WordPress / PHP

```php
<?php
$payload = [
  'name' => $_POST['name'] ?? null,
  'email' => $_POST['email'] ?? null,
  'phone' => $_POST['phone'] ?? null,
  'whatsapp' => $_POST['whatsapp'] ?? null,
  'course' => $_POST['course'] ?? null,
  'university' => $_POST['university'] ?? null,
  'mode' => $_POST['mode'] ?? null,
  'state' => $_POST['state'] ?? null,
  'qus' => $_POST['qus'] ?? null,
  'others' => $_POST['others'] ?? null,
  'source' => 'Website',
];

$ch = curl_init('https://crm.vidyamarg.com/api/leads/submit');
curl_setopt_array($ch, [
  CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
  CURLOPT_POSTFIELDS => json_encode($payload),
  CURLOPT_RETURNTRANSFER => true,
]);
$response = curl_exec($ch);
curl_close($ch);
echo $response;
```

---

## Notes

1. Phone format: `9876543210`, `+919876543210`, `p:+919876543210` — sab chalega; CRM last 10 digits rakhega.
2. Spam honeypot: agar `hp` / `website_url` field bhara ho to silently ignore.
3. Lead CRM me **NEW** stage pe assign hota hai (auto counsellor pick).
4. Same number dobara submit → naya lead nahi, purane pe activity update.
