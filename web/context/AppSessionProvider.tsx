"use client";
import { AppSession } from "@/types/AppSession";
import { createContext } from "react";

export const AppSessionContext = createContext<AppSession | null>(null);

export default function AppSessionProvider({ session, children }: { session: AppSession, children: React.ReactNode }) {
    return (
        <AppSessionContext.Provider value={session}>
            {children}
        </AppSessionContext.Provider>
    );
}