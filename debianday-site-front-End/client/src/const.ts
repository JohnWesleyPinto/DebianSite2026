export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export const getLoginUrl = () => {
  const checkinUrl = import.meta.env.VITE_CHECKIN_URL || 'http://localhost:3000';
  const landingUrl = import.meta.env.VITE_LANDING_URL || 'http://localhost:5000';
  return `${checkinUrl}/login?redirect=${landingUrl}/adminpages`;
};
