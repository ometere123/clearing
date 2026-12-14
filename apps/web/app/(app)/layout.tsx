import { AppBar } from "@/components/AppBar";
/** Application environment: workspace header, no marketing footer. */
export default function AppGroupLayout({ children }: { children: React.ReactNode }) { return (<><AppBar /><main id="main">{children}</main></>); }
