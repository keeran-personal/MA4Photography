import AdminApp from "./admin/AdminApp.jsx";
import SiteApp from "./site/SiteApp.jsx";

/* One app, two pages: /admin is the studio's admin panel, everything else is the website */
export default function App() {
  const isAdmin = /^\/admin\/?$/.test(window.location.pathname);
  return isAdmin ? <AdminApp /> : <SiteApp />;
}
