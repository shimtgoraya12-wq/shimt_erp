export const BASE_URL = "https://shimt-erp-1.onrender.com/api";

export const API_PATHS = {
  LOGIN: `${BASE_URL}/auth/login`,
  FORGOT_PASSWORD_SEND_OTP: `${BASE_URL}/password/forgot-password/send-otp`,
  FORGOT_PASSWORD_VERIFY_OTP: `${BASE_URL}/password/forgot-password/verify-otp`,

  GET_MY_PROFILE: `${BASE_URL}/authusers/me`,
  GET_MY_STAFF_PROFILE: `${BASE_URL}/authusers/me/staff`,
  GET_MY_ADMIN_PROFILE: `${BASE_URL}/authusers/foradmin`,

  // Users
  CREATE_USER: `${BASE_URL}/authusers/create`,
  GET_USERS: `${BASE_URL}/authusers/allusers`,
  UPDATE_USER_STATUS: (id) => `${BASE_URL}/authusers/${id}/status`,

  // Sections admdin
  CREATE_SECTION: `${BASE_URL}/sections/create`,
  GET_SECTIONS: `${BASE_URL}/sections/all`,
  UPDATE_SECTION_STATUS: (id) => `${BASE_URL}/sections/${id}/status`,

  GET_ADMIN_STATS: `${BASE_URL}/authusers/stats`,

  // Sections (mentor)
  GET_MY_SECTIONS: `${BASE_URL}/sections/mine`,

  // Student-Section assignment (mentor)

  ASSIGN_STUDENTS: `${BASE_URL}/student-section/assign`,
  GET_UNASSIGNED_STUDENTS: `${BASE_URL}/student-section/unassigned`,
  GET_SECTION_STUDENTS: (id) => `${BASE_URL}/student-section/section/${id}`,
  GET_ASSIGNED_STUDENT_IDS: `${BASE_URL}/student-section/assigned-ids`,
  REMOVE_STUDENT_FROM_SECTION: (id) =>
    `${BASE_URL}/student-section/${id}/remove`,

  // Subjects
  CREATE_SUBJECT: `${BASE_URL}/subjects/create`,
  GET_SUBJECTS: `${BASE_URL}/subjects/all`,
  UPDATE_SUBJECT_STATUS: (id) => `${BASE_URL}/subjects/${id}/status`,

  // Timetable
  UPSERT_TIMETABLE_SLOT: `${BASE_URL}/timetable/slot`,
  GET_SECTION_TIMETABLE: (sectionId) =>
    `${BASE_URL}/timetable/section/${sectionId}`,
  DELETE_TIMETABLE_SLOT: (slotId) => `${BASE_URL}/timetable/slot/${slotId}`,

  // Attendance
  MARK_ATTENDANCE: `${BASE_URL}/attendance/mark`,
  GET_ATTENDANCE_BY_DATE: `${BASE_URL}/attendance`,
  GET_ATTENDANCE_HISTORY: `${BASE_URL}/attendance/history`,

  GET_ATTENDANCE_PERIODS: `${BASE_URL}/attendance/periods`,
  GET_ATTENDANCE_ANALYTICS: `${BASE_URL}/attendance/analytics`,

  // Attendance (student)
  GET_MY_ATTENDANCE: `${BASE_URL}/attendance/my`,

  // Timetable (teacher)
  GET_MY_TEACHING_TIMETABLE: `${BASE_URL}/timetable/teacher-mine`,

  // Timetable (teacher assignments for attendance picker)
  GET_TEACHER_ASSIGNMENTS: `${BASE_URL}/timetable/teacher-assignments`,

  // Marks
  UPSERT_MARKS: `${BASE_URL}/marks/upsert`,
  GET_SECTION_SUBJECT_MARKS: `${BASE_URL}/marks`,
  GET_STUDENT_MARKS_RECORD: (studentId) =>
    `${BASE_URL}/marks/student/${studentId}`,

  // Marks (student)
  GET_MY_MARKS: `${BASE_URL}/marks/my`,

  // Fees
  CREATE_FEE_STRUCTURE: `${BASE_URL}/fees/create`,
  GET_STUDENT_FEES: (studentId) => `${BASE_URL}/fees/student/${studentId}`,
  UPDATE_FEE_AMOUNT: (id) => `${BASE_URL}/fees/${id}/amount`,
  PAY_FEE: (id) => `${BASE_URL}/fees/${id}/pay`,

  // Fees (student)
  GET_MY_FEES: `${BASE_URL}/fees/my`,
  CREATE_RAZORPAY_ORDER: (feeId) => `${BASE_URL}/fees/${feeId}/razorpay/order`,
  VERIFY_RAZORPAY_PAYMENT: `${BASE_URL}/fees/razorpay/verify`,

  // Content (teacher)
  UPLOAD_CONTENT: `${BASE_URL}/content/upload`,
  GET_SECTION_CONTENT: (sectionId) =>
    `${BASE_URL}/content/section/${sectionId}`,
  DELETE_CONTENT: (id) => `${BASE_URL}/content/${id}`,

  // Content (student)
  GET_MY_CONTENT: `${BASE_URL}/content/my`,

  // Student Profile (separate model)
  GET_MY_FULL_PROFILE: `${BASE_URL}/student-profile/me`,
  UPDATE_MY_PROFILE: `${BASE_URL}/student-profile/me`,
  UPDATE_MY_PROFILE_IMAGE: `${BASE_URL}/student-profile/me/image`,
  GET_FEE_ANALYTICS: `${BASE_URL}/fees/analytics`,

  UPSERT_SGPA: `${BASE_URL}/sgpa/upsert`,
  GET_SECTION_SGPA: `${BASE_URL}/sgpa`,
  GET_MY_SGPA: `${BASE_URL}/sgpa/my`,

  PROMOTE_SECTION_SEMESTER: (id) => `${BASE_URL}/sections/${id}/promote`,

  GET_MY_SECTION_TIMETABLE: `${BASE_URL}/timetable/student-mine`,

  // Library
  ISSUE_BOOK: `${BASE_URL}/books/issue`,
  GET_ISSUED_BOOKS: `${BASE_URL}/books/all`,
  MARK_BOOK_RETURNED: (id) => `${BASE_URL}/books/${id}/return`,
  GET_MY_BOOKS: `${BASE_URL}/books/my`,
  GET_LIBRARIAN_STATS: `${BASE_URL}/books/stats`,

  CREATE_ALUMNI: `${BASE_URL}/alumni/create`,
  GET_ALUMNI: `${BASE_URL}/alumni/all`,
  UPDATE_ALUMNI_STATUS: (id) => `${BASE_URL}/alumni/${id}/status`,
  DELETE_ALUMNI: (id) => `${BASE_URL}/alumni/${id}`,
  GET_PUBLIC_ALUMNI: `${BASE_URL}/alumni/public`,

  CREATE_NOTIFICATION: `${BASE_URL}/notifications/create`,
  GET_NOTIFICATIONS: `${BASE_URL}/notifications/all`,
  UPDATE_NOTIFICATION_STATUS: (id) => `${BASE_URL}/notifications/${id}/status`,
  DELETE_NOTIFICATION: (id) => `${BASE_URL}/notifications/${id}`,
  GET_ACTIVE_NOTIFICATIONS: `${BASE_URL}/notifications/active`,
  // Assignments (student)
  SUBMIT_ASSIGNMENT: `${BASE_URL}/assignments/submit`,
  GET_ASSIGNMENT_STATUS: `${BASE_URL}/assignments/status`,
  PREVIEW_ASSIGNMENT: (id) => `${BASE_URL}/assignments/${id}/preview`,

  // Assignments (teacher/mentor)
  GET_SECTION_ASSIGNMENT_SUBMISSIONS: `${BASE_URL}/assignments/section-submissions`,

  // Leave Requests (student)
  CREATE_LEAVE_REQUEST: `${BASE_URL}/leave-requests`,
  GET_MY_LEAVE_REQUESTS: `${BASE_URL}/leave-requests/my`,
  CANCEL_LEAVE_REQUEST: (id) => `${BASE_URL}/leave-requests/${id}/cancel`,

  // Leave Requests (mentor/teacher)
  GET_SECTION_LEAVE_REQUESTS: `${BASE_URL}/leave-requests/section`,
  REVIEW_LEAVE_REQUEST: (id) => `${BASE_URL}/leave-requests/${id}/review`,
  GET_MY_PENDING_LEAVE_COUNT: `${BASE_URL}/leave-requests/pending-count`,
  GET_PENDING_LEAVE_BY_SECTION: `${BASE_URL}/leave-requests/pending-count-by-section`,
};



