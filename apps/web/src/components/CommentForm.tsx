"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

interface CommentFormProps {
	onSubmit: (text: string) => Promise<void>;
	onCancel?: () => void;
	placeholder?: string;
	isLoading?: boolean;
}

export function CommentForm({
	onSubmit,
	onCancel,
	placeholder = "Write a comment...",
	isLoading = false,
}: CommentFormProps) {
	const [text, setText] = useState("");
	const [error, setError] = useState("");

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const trimmedText = text.trim();

		if (!trimmedText) {
			setError("Comment text is required");
			return;
		}

		setError("");
		try {
			await onSubmit(trimmedText);
			setText("");
		} catch (err) {
			console.error(err);
			setError("Failed to submit comment");
		}
	};

	const handleCancel = () => {
		setText("");
		setError("");
		onCancel?.();
	};

	return (
		<form onSubmit={handleSubmit} className="space-y-2">
			<Textarea
				value={text}
				onChange={(e) => {
					setText(e.target.value);
					setError("");
				}}
				placeholder={placeholder}
				rows={3}
				disabled={isLoading}
				className="resize-none"
			/>
			{error && <p className="text-sm text-destructive">{error}</p>}
			<div className="flex gap-2">
				<Button type="submit" disabled={isLoading || !text.trim()}>
					{isLoading ? "Submitting..." : "Submit"}
				</Button>
				{onCancel && (
					<Button
						type="button"
						variant="outline"
						onClick={handleCancel}
						disabled={isLoading}
					>
						Cancel
					</Button>
				)}
			</div>
		</form>
	);
}
