export const API_ROUTES = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    FORGOT: "/auth/forgot",
    RESET: "/auth/reset",
    REFRESH: "/auth/refresh",
  },
  USER: {
    ME: "/user/me",
  },
  HOLIDAY: {
    HOLIDAY: "/holidays",
  },
  DASHBOARD: {
    ROOT: "/dashboard",
  },
  ATTENDANCE: {
    LIST: "/attendance",
    ME: "/attendance/me",
    CHECKIN: "/attendance/checkin",
    CHECKOUT: "/attendance/checkout",
  },

  LEAVE: {
    ROOT: "/leaves",
    ME: "/leaves/me",
    APPROVE: (id: string) => `/leaves/${id}/approve`,
    REJECT: (id: string) => `/leaves/${id}/reject`,
  },
};
