export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Point directly to our local login route
export const getLoginUrl = () => {
  return "http://localhost:3000/login?redirect=http://localhost:5000/adminpages";
};
