// // import { getToken } from "next-auth/jwt";
// // import { NextResponse } from "next/server";
// // import type { NextRequest } from "next/server";
// // // export { default } from "next-auth/middleware";

// // // This function can be marked `async` if using `await` inside
// // export async function proxy(request: NextRequest) {
// //   const token = await getToken({ req: request });
// //   const url = request.nextUrl;

// //   if (
// //     token &&
// //     (url.pathname.startsWith("/sign-in") ||
// //       url.pathname.startsWith("/sign-up") ||
// //       url.pathname.startsWith("/verify") ||
// //       url.pathname === "/")
// //   ) {
// //     return NextResponse.redirect(new URL("/dashboard", request.url));
// //   }
// //   return NextResponse.redirect(new URL("/home", request.url));
// // }

// // export const config = {
// //   matcher: ["/sign-in", "/sign-up", "/", "/dashboard/:path*", "/verify/:path*"],
// // };

// import { getToken } from "next-auth/jwt"; //// it is used to get the jwt token from next-auth
// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";

// export async function proxy(request: NextRequest) {
//   const token = await getToken({ req: request }); // it is used to get the jwt token from next-auth
//   const url = request.nextUrl;

//   const isAuthPage =
//     url.pathname.startsWith("/sign-in") ||
//     url.pathname.startsWith("/sign-up") ||
//     url.pathname.startsWith("/verify") ||
//     url.pathname === "/";

//   if (token && isAuthPage) {
//     return NextResponse.redirect(new URL("/dashboard", request.url));
//   }

//   if (!token && url.pathname.startsWith("/dashboard")) {
//     return NextResponse.redirect(new URL("/sign-in", request.url));
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ["/sign-in", "/sign-up", "/", "/dashboard/:path*", "/verify/:path*"],
// };

// //const token = await getToken({ req: request });
// // Here:
// // - req receives the incoming request.
// // - NextAuth looks for its JWT session token, generally stored in a cookie.
// // - If a valid token is found, it returns the decoded token.
// // - Otherwise, it returns null.

// //const url = request.nextUrl;
// // This gives you access to the requested URL.
// // For example, if the user visits:
// // http://localhost:3000/dashboard/profile

import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const token = await getToken({ req: request });
  const pathname = request.nextUrl.pathname;

  const isAuthPage =
    pathname.startsWith("/sign-in") ||
    pathname.startsWith("/sign-up") ||
    pathname.startsWith("/verify");

  // Logged-in users visiting auth pages or homepage
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Protect dashboard
  if (!token && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/sign-in", "/sign-up", "/verify/:path*", "/dashboard/:path*"],
};
