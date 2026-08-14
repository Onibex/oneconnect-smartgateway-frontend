import { useEffect } from "react";
import Head from "next/head";
import { gtm } from "../lib/gtm";
import Login from "./authentication/login";

export default function Home() {
  useEffect(() => {
    gtm.push({ event: "page_view" });
  }, []);

  return (
    <>
      <Head>
        <title>One Connect</title>
      </Head>
      <Login />
    </>
  );
}
