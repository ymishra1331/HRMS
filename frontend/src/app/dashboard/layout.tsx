"use client";

import { AuthProvider, useAuth } from "@/context/AuthContext";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/app-sidebar";

function DashboardGuard({ children }: { children: React.ReactNode }) {
  const { loading, user } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) return null;

  return <>{children}</>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <SidebarProvider>
        <DashboardGuard>
          <aside className="w-[220px] border-r bg-background">
            <AppSidebar />
          </aside>

          <main className="flex-1 p-6 bg-muted/40">{children}</main>
        </DashboardGuard>
      </SidebarProvider>
    </AuthProvider>
  );
}




// "use client";

// import { AuthProvider, useAuth } from "@/context/AuthContext";
// import { SidebarProvider } from "@/components/ui/sidebar";
// import { AppSidebar } from "@/components/dashboard/app-sidebar";

// function DashboardGuard({ children }: { children: React.ReactNode }) {
//   const { loading, user } = useAuth();

//   if (loading) {
//     return (
//       <div className="flex h-screen items-center justify-center">
//         Loading...
//       </div>
//     );
//   }

//   if (!user) return null;

//   return <>{children}</>;
// }

// export default function DashboardLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   return (
//     <SidebarProvider>
//       <AuthProvider>
//         <DashboardGuard>
//           <aside className="w-[220px] border-r bg-background">
//             <AppSidebar />
//           </aside>

//           <main className="flex-1 p-6 bg-muted/40">{children}</main>
//         </DashboardGuard>
//       </AuthProvider>
//     </SidebarProvider>
//   );
// }
