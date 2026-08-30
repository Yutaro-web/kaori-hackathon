/// <reference types="vite/client" />

declare module "*.css" {
  const content: { readonly [key: string]: string };
  export default content;
}
