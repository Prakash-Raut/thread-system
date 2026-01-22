import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

export interface User {
	_id: string;
	name: string;
	email: string;
}

interface AuthState {
	user: User | null;
}

interface AuthActions {
	setUser: (user: User) => void;
	logout: () => void;
}

export type AuthStore = AuthState & AuthActions;

const initialState: AuthState = {
	user: null,
};

export const useAuthStore = create<AuthStore>()(
	devtools(
		persist(
			(set) => ({
				...initialState,
				setUser: (user) => set({ user }),
				logout: () => set({ user: null }),
			}),
			{ name: "authStore" },
		),
	),
);
