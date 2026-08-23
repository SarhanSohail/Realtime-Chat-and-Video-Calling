import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";

export default function Layout({ children, authUser, showSidebar = true, backTo }) {
  return (
    <div className="min-h-screen flex bg-base-100">
      {showSidebar && <Sidebar authUser={authUser} />}

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar authUser={authUser} backTo={backTo} />
        <main className={`flex-1 overflow-y-auto bg-mesh ${showSidebar ? "pb-16 lg:pb-0" : ""}`}>
          {children}
        </main>
      </div>

      {showSidebar && <MobileNav />}
    </div>
  );
}
