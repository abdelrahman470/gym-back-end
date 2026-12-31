# Workout Plans & Exercises API Documentation

## General Info
- **Base URL:** `http://localhost:3000`
- **Auth Header:** `authorization: <JWT_TOKEN>`
- **Content-Type:** `application/json`

---

## 1. Plans (`/api/plans`)

### `POST /api/plans`
- **Role:** Coach
- **Description:** إنشاء خطة تدريب جديدة (بتبدأ بحالة `draft`، و `coachId` بيتاخد أوتوماتيك من الـ Token).
- **Body:**
```json
{
  "PlanName": "Beginner Plan",
  "description": "test",
  "goal": "gain",
  "level": "beginner",
  "durationInWeeks": 4,
  "image": {
    "url": "[https://example.com/image.jpg](https://example.com/image.jpg)",
    "public_id": "plan_img_1"
  }
}
```
  - **Required:** `PlanName`
  - **Optional:** `description`, `goal` (enum), `level` (enum), `durationInWeeks` (min: `1`), `image` (`{ url, public_id }`)
- **Success (`201`):** `{ "message": "plan was created successfully", "plan": { ... } }`
- **Errors:** `400` Validation error | `401` Unauthorized

---

### `GET /api/plans`
- **Role:** Public
- **Description:** عرض كل الخطط المنشورة (`published`) فقط.
- **Success (`200`):** `[ { ... }, { ... } ]`

---

### `GET /api/plans/coach`
- **Role:** Coach
- **Description:** عرض كل خطط الكوتش الحالي (بما فيها `draft` و `published` و `archived`).
- **Success (`200`):** `[ { ... }, { ... } ]`
- **Errors:** `401` Unauthorized

---

### `GET /api/plans/me`
- **Role:** Client
- **Description:** عرض الخطة المفعّلة للعميل الحالي مع يومه الحالي وتمارين الخطة مترتبة.
- **Success (`200`):** `{ "plan": { ... }, "currentDayNumber": 1, "exercises": [ ... ] }`
- **Errors:** `401` Unauthorized | `404` `user not found` / `you do not have an active plan`

---

### `GET /api/plans/:id`
- **Role:** Public (for `published`) / Owner Coach (for `draft` or `archived`)
- **Description:** عرض تفاصيل خطة واحدة.
- **Success (`200`):** `{ ...plan }`
- **Errors:** `400` `invalid plan id` | `404` `plan not found`

---

### `PATCH /api/plans/:id`
- **Role:** Owner Coach
- **Description:** تعديل بيانات الخطة (`PlanName`, `description`, `goal`, `level`, `durationInWeeks`, `image`).
- **Body (any subset):**
```json
{
  "PlanName": "Beginner Plan v2",
  "durationInWeeks": 6
}
```
- **Success (`200`):** `{ "message": "plan was edited successfully", "plan": { ... } }`
- **Errors:** `400` `invalid plan id` / validation | `403` `you do not have permission` | `404` `plan not found` | `409` `some exercises are outside the new duration`

---

### `PATCH /api/plans/:id/status`
- **Role:** Owner Coach
- **Description:** تغيير حالة الخطة (`draft`, `published`, `archived` حسب `PlanStatusEnum`).
- **Body:**
```json
{
  "status": "published"
}
```
- **Success (`200`):** `{ "message": "plan status was updated successfully", "plan": { ... } }`
- **Errors:** `400` `status is required` / `invalid status` | `403` `you do not have permission` | `404` `plan not found`

---

### `DELETE /api/plans/:id`
- **Role:** Owner Coach
- **Description:** حذف الخطة وكل التمارين المرتبطة بيها (ممنوع لو مستخدمة في `Package` أو مربوطة بعملاء).
- **Success (`200`):** `{ "message": "plan was deleted successfully", "plan": { ... } }`
- **Errors:** `400` `invalid plan id` | `403` `you do not have permission` | `404` `plan not found` | `409` `plan is used in a package, edit the package first` / `plan is assigned to clients, archive it instead`

---

## 2. Exercises (`/api/exercises`)

### `POST /api/exercises`
- **Role:** Owner Coach
- **Description:** إضافة تمرين جديد داخل خطة مملوكة للكوتش الحالي.
- **Body:**
```json
{
  "planId": "<PLAN_ID>",
  "ExerciseName": "Squat",
  "dayNumber": 1,
  "sets": "3",
  "reps": "10-12",
  "restTimeInSec": 60,
  "order": 1,
  "video": {
    "url": "[https://example.com/video.mp4](https://example.com/video.mp4)",
    "public_id": "ex_vid_1"
  }
}
```
  - **Required:** `planId`, `ExerciseName`, `dayNumber` (min: `1`), `sets`, `reps`, `restTimeInSec` (min: `0`), `order` (min: `1`)
  - **Optional:** `video` (`{ url, public_id }`)
- **Success (`201`):** `{ "message": "exercise was added successfully", "exercise": { ... } }`
- **Errors:** `400` `planId is required` / `dayNumber is outside the plan duration` / validation | `403` `you do not have permission` | `404` `plan not found` | `409` `this order is already used in this day`

---

### `GET /api/exercises/plan/:planId`
- **Role:** Owner Coach OR Assigned Client (if plan is `published`)
- **Description:** عرض كل تمارين الخطة مترتبة حسب `dayNumber` ثم `order`.
- **Success (`200`):** `[ { ... }, { ... } ]`
- **Errors:** `400` `invalid plan id` | `403` `you do not have permission` | `404` `plan not found`

---

### `GET /api/exercises/:id`
- **Role:** Owner Coach OR Assigned Client (if plan is `published`)
- **Description:** عرض تفاصيل تمرين واحد.
- **Success (`200`):** `{ ...exercise }`
- **Errors:** `400` `invalid exercise id` | `403` `you do not have permission` | `404` `exercise not found`

---

### `PATCH /api/exercises/:id`
- **Role:** Owner Coach
- **Description:** تعديل تمرين (`ExerciseName`, `dayNumber`, `video`, `sets`, `reps`, `restTimeInSec`). لو `dayNumber` اتغيّر، التمرين بيتنقل أوتوماتيك لآخر ترتيب في اليوم الجديد.
- **Body (any subset):**
```json
{
  "reps": "8",
  "dayNumber": 2
}
```
- **Success (`200`):** `{ "message": "exercise was edited successfully", "exercise": { ... } }`
- **Errors:** `400` `invalid exercise id` / `dayNumber is outside the plan duration` | `403` `you do not have permission` | `404` `exercise not found` | `409` `this order is already used in this day`

---

### `PATCH /api/exercises/:id/order`
- **Role:** Owner Coach
- **Description:** تغيير ترتيب التمرين داخل نفس اليوم مع إعادة ترقيم باقي التمارين أوتوماتيك (`1..N`).
- **Body:**
```json
{
  "order": 1
}
```
- **Success (`200`):** `{ "message": "order was updated successfully", "exercises": [ ... ] }`
- **Errors:** `400` `order must be a positive integer` / `invalid exercise id` | `403` `you do not have permission` | `404` `exercise not found`

---

### `DELETE /api/exercises/:id`
- **Role:** Owner Coach
- **Description:** حذف تمرين. لو الخطة `published` ومربوطة بعملاء، لازم تبعت `?force=true` لتأكيد الحذف.
- **Query Params:** `force=true` (اختياري)
- **Success (`200`):** `{ "message": "exercise was deleted successfully", "exercise": { ... } }`
- **Errors:** `400` `invalid exercise id` | `403` `you do not have permission` | `404` `exercise not found` | `409` `<N> client(s) are using this plan, add ?force=true to delete`