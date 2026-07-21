import { NavLink, Outlet, useLocation } from "react-router-dom";
import { LayoutGrid, ShieldCheck } from "lucide-react";
import { useCurrentUserProfile } from "@lark-apaas/client-toolkit/hooks/useCurrentUserProfile";
import { useAppInfo } from "@lark-apaas/client-toolkit/hooks/useAppInfo";
import { useAuth, ROLE_SUBJECT } from "@lark-apaas/client-toolkit/auth";

const NAV_ITEMS = [
  { path: "/", label: "Home", icon: LayoutGrid, end: true, adminOnly: false },
  {
    path: "/admin/authorizations",
    label: "Authorizations",
    icon: ShieldCheck,
    end: false,
    adminOnly: true,
  },
];

const GUEST_AVATAR =
  "https://lf3-static.bytednsdoc.com/obj/eden-cn/LMfspH/ljhwZthlaukjlkulzlp/miao/no-person.svg";

const Layout = () => {
  const userInfo = useCurrentUserProfile();
  const { appName } = useAppInfo();
  const { pathname } = useLocation();
  const { ability, isLoading } = useAuth();

  const isAdmin = !isLoading && ability.can("admin", ROLE_SUBJECT);
  const navItems = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  const isDetailRoute =
    /^\/(buildings|alarms)\//.test(pathname) && pathname !== "/";

  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-background">
        <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <LayoutGrid className="size-4" />
              </div>
              <span className="text-base font-bold tracking-tight">
                {appName || "Indoor Air Quality"}
              </span>
            </div>
            <img
              src={userInfo?.avatar || GUEST_AVATAR}
              alt={userInfo?.name || "Guest"}
              className="size-8 rounded-full border border-border object-cover"
            />
          </div>

          {!isDetailRoute && (
            <nav className="flex items-center gap-1 px-2">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className="relative flex-1"
                >
                  {({ isActive }) => (
                    <span
                      className={`flex items-center justify-center gap-1.5 py-2.5 text-sm transition-colors ${
                        isActive
                          ? "font-semibold text-primary"
                          : "text-muted-foreground"
                      }`}
                    >
                      <item.icon className="size-4" />
                      {item.label}
                      {isActive && (
                        <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary" />
                      )}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>
          )}
        </header>

        <main className="flex-1 px-4 py-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
