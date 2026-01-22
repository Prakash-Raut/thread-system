"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "./ui/button";

import { logout } from "@/lib/api";
import { useAuthStore } from "@/lib/auth";
import { useMutation } from "@tanstack/react-query";
import { ModeToggle } from "./mode-toggle";

export default function Header() {
	const router = useRouter();
	const links = [{ to: "/", label: "Home" }] as const;
	const { user, logout: logoutFromStore } = useAuthStore();

	const { mutate: logoutMutate } = useMutation({
		mutationKey: ["logout"],
		mutationFn: logout,
		onSuccess: async () => {
			logoutFromStore();
			router.push("/auth/login");
			return;
		},
	});

	return (
		<div>
			<div className="flex flex-row items-center justify-between px-2 py-1">
				<nav className="flex gap-4 text-lg">
					{links.map(({ to, label }) => {
						return (
							<Link key={to} href={to}>
								{label}
							</Link>
						);
					})}
				</nav>
				<div className="flex items-center gap-2">
					<ModeToggle />
					{user ? (
						<Button onClick={() => logoutMutate()}>Logout</Button>
					) : (
						<Button onClick={() => router.push("/auth/login")}>Login</Button>
					)}
				</div>
			</div>
			<hr />
		</div>
	);
}
