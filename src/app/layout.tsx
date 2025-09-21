import type { Metadata } from "next";
import "./globals.css";
import { ApolloWrapper } from '../lib/apollo-wrapper';

export const metadata: Metadata = {
  title: "Todo App",
  description: "A GraphQL Todo App with Next.js and PostgreSQL",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ApolloWrapper>{children}</ApolloWrapper>
      </body>
    </html>
  );
}
