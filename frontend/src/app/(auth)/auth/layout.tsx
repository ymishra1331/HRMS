// import type { ReactNode } from "react";
// import HRMS from "@/assets/HRMS.jpg"

// export default function AuthLayout({ children }: { children: ReactNode }) {
//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-500 to-indigo-600">
//       {children}
//     </div>
//   );
// }
import type { ReactNode } from "react";
import Image from "next/image";
import HRMS from "@/assets/newHRMS1.png";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen w-full">

      {/* FULL PAGE BACKGROUND IMAGE */}
      <Image
        src={HRMS}
        alt="HRMS Illustration"
        fill
        className="object-cover"
        priority
      />

      {/* OVERLAY TO ENSURE TEXT READABILITY (OPTIONAL) */}
      <div className="absolute inset-0 bg-black/5" />

      {/* CONTENT AREA */}
      <div className="relative min-h-screen flex">

        {/* EMPTY LEFT SPACE (2/3 WIDTH) */}
        <div className="hidden md:block w-2/3" />

        {/* RIGHT SIDE — FORM */}
        <div className="w-full md:w-1/3 flex items-center justify-center p-8 pr-30">
          <div className="w-full max-w-md bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-4">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
