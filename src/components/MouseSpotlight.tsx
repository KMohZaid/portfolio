"use client";

import { useEffect, useState } from "react";

export const MouseSpotlight = () => {
	const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

	useEffect(() => {
		const handleMouseMove = (event: MouseEvent) => {
			setMousePosition({ x: event.clientX, y: event.clientY });
		};

		window.addEventListener("mousemove", handleMouseMove);
		return () => window.removeEventListener("mousemove", handleMouseMove);
	}, []);

	return (
		<div
			className="pointer-events-none fixed inset-0 z-0 mix-blend-screen opacity-20" aria-hidden="true"
			style={{ background: `radial-gradient(800px circle at ${mousePosition.x}px ${mousePosition.y}px, hsl(280 75% 65% / 0.18), hsl(340 70% 55% / 0.1) 40%, transparent 60%)` }}
		/>
	);
};
