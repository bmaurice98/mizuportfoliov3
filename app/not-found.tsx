import Navbar from "@/components/navbar";
import React from "react";

function NotFoundPage() {
  return (
    <div className="bg-background text-on-background font-body-md text-body-md min-h-screen pt-20">
      <Navbar />
      <h1>404</h1>
      <p>Page not found</p>
    </div>
  );
}

export default NotFoundPage;
