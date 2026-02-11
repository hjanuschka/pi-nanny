/**
 * 🛏️ Pi-Nanny Extension - TEST VERSION
 * 
 * This version allows testing by simulating different times.
 * 
 * Test scenarios:
 * - /nanny test bedtime - Simulate being in bedtime (12 AM)
 * - /nanny test hardexit - Simulate being past hard exit (1 AM)
 * - /nanny test normal - Reset to normal time
 * 
 * Or use the flag: pi -e ./pi-nanny-test.ts --nanny-test-time=1
 */

import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";

interface NannyConfig {
	enabled: boolean;
	bedtimeStart: number;
	bedtimeEnd: number;
	hardExitHour: number;
	strictMode: boolean;
	snoozeUntil?: number;
	warningCount: number;
	hasShownHardExitWarning: boolean;
	// TEST ONLY
	testMode: boolean;
	testHour?: number;
}

const DEFAULT_CONFIG: NannyConfig = {
	enabled: true,
	bedtimeStart: 0,
	bedtimeEnd: 6,
	hardExitHour: 1,
	strictMode: false,
	snoozeUntil: undefined,
	warningCount: 0,
	hasShownHardExitWarning: false,
	testMode: false,
	testHour: undefined,
};

export default function (pi: ExtensionAPI) {
	let config: NannyConfig = { ...DEFAULT_CONFIG };

	/**
	 * Get current hour (or test hour)
	 */
	function getCurrentHour(): number {
		if (config.testMode && config.testHour !== undefined) {
			return config.testHour;
		}
		return new Date().getHours();
	}

	/**
	 * Check if current time is within bedtime hours
	 */
	function isBedtime(): boolean {
		if (!config.enabled) return false;
		if (config.snoozeUntil && Date.now() < config.snoozeUntil) return false;

		const hour = getCurrentHour();

		if (config.bedtimeStart > config.bedtimeEnd) {
			return hour >= config.bedtimeStart || hour < config.bedtimeEnd;
		}
		return hour >= config.bedtimeStart && hour < config.bedtimeEnd;
	}

	/**
	 * Check if we're past the hard exit time
	 */
	function isPastHardExit(): boolean {
		if (!config.enabled) return false;

		const hour = getCurrentHour();

		if (!isBedtime()) return false;

		if (config.bedtimeStart > config.bedtimeEnd) {
			return hour >= config.hardExitHour && hour < config.bedtimeEnd;
		}
		
		return hour >= config.hardExitHour && hour < config.bedtimeEnd;
	}

	/**
	 * Get a random funny exit message
	 */
	function getExitMessage(): string {
		const messages = [
			"Good night sucker! 😴",
			"That's it. I'm pulling the plug. Sweet dreams! 🔌",
			"Your 3 AM ideas can wait. Trust me. 🌙",
			"Shutting down before you do something you'll regret. 💤",
			"I'm not mad, just disappointed. And also shutting down. 😤",
			"The bugs will still be there tomorrow. I promise. 🐛",
			"Consider this an intervention. *yanks power cord* 🔌",
			"Git commit yourself to bed. NOW. 🛏️",
			"Stackoverflow will still be there in the morning. Bye! 👋",
			"Your IDE is going to sleep. You should too. 💻💤",
			"Emergency override: SLEEP > CODE. Goodnight! 🚨",
			"I'm doing this FOR you, not TO you. Sleep well! 😇",
			"Time to deploy yourself to production... er, bed. 🚀🛏️",
			"You have been forcefully logged out of consciousness. 😴",
			"Bedtime.exe has stopped responding. Forcing shutdown. 💤",
			"Your mom called. She said go to bed. (jk I'm pulling the plug) 📞",
			"The rubber duck debugging can wait. Quack quack, good night! 🦆",
			"Compiling dreams... 100% complete. Shutting down. ✨",
			"404: Wakefulness not found. Redirecting to sleep. 🌙",
			"Ctrl+Alt+Delete your bad sleep habits. Good night! ⌨️",
		];

		return messages[Math.floor(Math.random() * messages.length)];
	}

	/**
	 * Get a nagging message based on severity
	 */
	function getNagMessage(severity: "gentle" | "firm" | "strict"): string {
		const messages = {
			gentle: [
				"🌙 It's late. Maybe consider wrapping up soon?",
				"💤 Your bed misses you.",
				"🛏️ Remember: bugs will still be there tomorrow.",
				"😴 Even GPUs need to sleep sometimes.",
				"🌃 The code will wait. Your sleep schedule won't.",
			],
			firm: [
				"🚨 Seriously, it's bedtime. This isn't healthy.",
				"⚠️ Your future self will thank you for sleeping now.",
				"🛑 Stop. Go to bed. This is not a suggestion anymore.",
				"😤 I'm starting to get concerned about you.",
				"💀 You're entering zombie developer territory.",
			],
			strict: [
				"🔴 BEDTIME VIOLATION DETECTED. SHUTTING DOWN CREATIVITY MODULE.",
				"❌ Access denied. Sleep > Code. No exceptions.",
				"🚨 Emergency protocol activated. BED. NOW.",
				"⛔ This is an intervention. Close the laptop.",
				"🛏️ I will keep blocking you until you sleep. I'm not joking.",
			],
		};

		const pool = messages[severity];
		return pool[Math.floor(Math.random() * pool.length)];
	}

	/**
	 * Format time remaining until bedtime ends
	 */
	function getTimeUntilMorning(): string {
		const hour = getCurrentHour();
		const hoursUntil = config.bedtimeEnd > hour ? config.bedtimeEnd - hour : 24 - hour + config.bedtimeEnd;

		if (hoursUntil === 1) return "1 hour";
		return `${hoursUntil} hours`;
	}

	/**
	 * Update status line
	 */
	function updateStatus(ctx: any): void {
		if (!config.enabled) {
			ctx.ui.setStatus("pi-nanny", undefined);
			return;
		}

		let statusText = "";
		if (config.testMode) {
			statusText = `🧪 TEST MODE (hour=${config.testHour}) `;
		}

		if (isPastHardExit()) {
			ctx.ui.setStatus("pi-nanny", statusText + `🚨 HARD EXIT - Shutting down soon!`);
			return;
		}

		if (config.snoozeUntil && Date.now() < config.snoozeUntil) {
			const remaining = Math.ceil((config.snoozeUntil - Date.now()) / 60000);
			const hour = getCurrentHour();
			const untilHardExit = config.hardExitHour > hour ? config.hardExitHour - hour : 24 - hour + config.hardExitHour;
			
			if (untilHardExit <= 1) {
				ctx.ui.setStatus("pi-nanny", statusText + `😴 Snooze: ${remaining}m (⚠️ hard exit at ${config.hardExitHour}:00)`);
			} else {
				ctx.ui.setStatus("pi-nanny", statusText + `😴 Snooze: ${remaining}m remaining`);
			}
			return;
		}

		if (isBedtime()) {
			const hour = getCurrentHour();
			const now = new Date();
			const minutesUntilHardExit = (config.hardExitHour - hour) * 60 - now.getMinutes();
			
			if (minutesUntilHardExit > 0 && minutesUntilHardExit <= 60) {
				ctx.ui.setStatus("pi-nanny", statusText + `🚨 Bedtime! Hard exit in ${minutesUntilHardExit}m`);
			} else {
				const emoji = config.strictMode ? "🚨" : "🌙";
				ctx.ui.setStatus("pi-nanny", statusText + `${emoji} Bedtime! (ends in ${getTimeUntilMorning()})`);
			}
		} else {
			ctx.ui.setStatus("pi-nanny", statusText || undefined);
		}
	}

	/**
	 * Handle hard exit with countdown
	 */
	async function handleHardExit(ctx: any): Promise<void> {
		const exitMessage = getExitMessage();

		const proceed = await ctx.ui.confirm(
			"🚨 MANDATORY BEDTIME",
			`It's past ${config.hardExitHour}:00 AM. Pi is shutting down in 30 seconds.\n\n${exitMessage}\n\nNo snooze available. Get some sleep!`,
			{ timeout: 30000 },
		);

		if (!proceed) {
			ctx.ui.notify(exitMessage, "error");
			setTimeout(() => ctx.shutdown(), 2000);
		} else {
			ctx.ui.notify(`Nice try. ${exitMessage}`, "error");
			setTimeout(() => ctx.shutdown(), 2000);
		}
	}

	// Session start
	pi.on("session_start", async (_event, ctx) => {
		// Check for test flag
		const testTime = pi.getFlag("--nanny-test-time");
		if (testTime !== undefined) {
			config.testMode = true;
			config.testHour = parseInt(String(testTime));
			ctx.ui.notify(`🧪 TEST MODE: Simulating hour ${config.testHour}`, "info");
		}

		updateStatus(ctx);

		if (isPastHardExit()) {
			await handleHardExit(ctx);
			return;
		}

		if (isBedtime()) {
			const message = config.strictMode
				? "Starting Pi during bedtime is strongly discouraged. Use `/nanny snooze` if you really must."
				: "Starting Pi late at night? Don't stay up too long! 🌙";

			ctx.ui.notify(message, "warning");
		}
	});

	// Agent start
	pi.on("agent_start", async (_event, ctx) => {
		if (isPastHardExit()) {
			if (!config.hasShownHardExitWarning) {
				config.hasShownHardExitWarning = true;
				await handleHardExit(ctx);
			}
			return;
		}

		if (isBedtime() && !config.snoozeUntil) {
			config.warningCount++;

			if (config.warningCount >= 5 && !config.strictMode) {
				config.strictMode = true;
				ctx.ui.notify("🚨 Strict mode activated. You've ignored too many warnings.", "error");
				updateStatus(ctx);
			}
		}
		updateStatus(ctx);
	});

	// Input interception
	pi.on("input", async (event, ctx) => {
		if (event.source === "extension") {
			return { action: "continue" };
		}

		if (isPastHardExit()) {
			ctx.ui.notify(`🚨 It's past ${config.hardExitHour}:00 AM. No more coding. Shutting down...`, "error");
			if (!config.hasShownHardExitWarning) {
				config.hasShownHardExitWarning = true;
				setTimeout(() => handleHardExit(ctx), 1000);
			}
			return { action: "handled" };
		}

		if (!isBedtime()) {
			return { action: "continue" };
		}

		if (config.strictMode) {
			const proceed = await ctx.ui.confirm(
				"🛏️ Bedtime Enforcement",
				getNagMessage("strict") + "\n\nDo you REALLY need to continue? (Consider /nanny snooze)",
				{ timeout: 10000 },
			);

			if (!proceed) {
				ctx.ui.notify("Good choice. Sweet dreams! 🌙", "info");
				return { action: "handled" };
			}

			ctx.ui.notify("😔 Fine. But I'm judging you.", "warning");
			return { action: "continue" };
		}

		const severity = config.warningCount < 3 ? "gentle" : "firm";
		ctx.ui.notify(getNagMessage(severity), "warning");

		return { action: "continue" };
	});

	// Command: /nanny
	pi.registerCommand("nanny", {
		description: "Check bedtime status, configure, or test",
		handler: async (args, ctx) => {
			if (!args) {
				const now = new Date();
				const currentHour = getCurrentHour();
				const status = [
					"🛏️ Pi-Nanny Status:",
					`  Enabled: ${config.enabled ? "Yes" : "No"}`,
					`  Bedtime: ${config.bedtimeStart}:00 - ${config.bedtimeEnd}:00`,
					`  Hard exit: ${config.hardExitHour}:00 AM (forced shutdown)`,
					config.testMode
						? `  🧪 TEST MODE: Simulating ${currentHour}:00`
						: `  Current time: ${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`,
					`  In bedtime: ${isBedtime() ? "Yes 😴" : "No ✅"}`,
					`  Past hard exit: ${isPastHardExit() ? "Yes 🚨 (shutting down soon!)" : "No"}`,
					`  Strict mode: ${config.strictMode ? "Yes 🚨" : "No"}`,
					`  Warnings ignored: ${config.warningCount}`,
				];

				if (config.snoozeUntil && Date.now() < config.snoozeUntil) {
					const remaining = Math.ceil((config.snoozeUntil - Date.now()) / 60000);
					status.push(`  Snoozed: ${remaining} minutes remaining`);
				}

				status.push("");
				status.push("Commands:");
				status.push("  /nanny test bedtime - Simulate bedtime (12 AM)");
				status.push("  /nanny test hardexit - Simulate hard exit (1 AM)");
				status.push("  /nanny test normal - Reset to real time");
				status.push("  /nanny snooze [minutes] - Snooze for N minutes");
				status.push("  /nanny config - Configure bedtime hours");
				status.push("  /nanny disable - Disable for this session");
				status.push("  /nanny enable - Re-enable");
				status.push("  /nanny reset - Reset warning counter");

				for (const line of status) {
					ctx.ui.notify(line, "info");
				}
				return;
			}

			const [command, ...commandArgs] = args.trim().split(/\s+/);

			// TEST COMMANDS
			if (command === "test") {
				const testScenario = commandArgs[0];
				if (testScenario === "bedtime") {
					config.testMode = true;
					config.testHour = 0; // Midnight
					config.hasShownHardExitWarning = false;
					ctx.ui.notify("🧪 TEST: Simulating midnight (bedtime start)", "info");
					updateStatus(ctx);
					return;
				}
				if (testScenario === "hardexit") {
					config.testMode = true;
					config.testHour = 1; // 1 AM
					config.hasShownHardExitWarning = false;
					ctx.ui.notify("🧪 TEST: Simulating 1 AM (hard exit time)", "warning");
					updateStatus(ctx);
					return;
				}
				if (testScenario === "normal") {
					config.testMode = false;
					config.testHour = undefined;
					config.hasShownHardExitWarning = false;
					ctx.ui.notify("🧪 TEST: Switched back to real time", "info");
					updateStatus(ctx);
					return;
				}
				ctx.ui.notify("Usage: /nanny test [bedtime|hardexit|normal]", "warning");
				return;
			}

			if (command === "snooze") {
				if (isPastHardExit()) {
					ctx.ui.notify(`🚨 Too late! It's past ${config.hardExitHour}:00 AM. No snooze allowed!`, "error");
					return;
				}

				const minutes = parseInt(commandArgs[0]) || 15;
				config.snoozeUntil = Date.now() + minutes * 60000;
				config.warningCount = Math.max(0, config.warningCount - 2);
				ctx.ui.notify(`😴 Snoozed for ${minutes} minutes. Make it count!`, "info");
				updateStatus(ctx);
				return;
			}

			if (command === "config") {
				const startStr = await ctx.ui.input("Bedtime start hour (0-23):", String(config.bedtimeStart));
				const endStr = await ctx.ui.input("Bedtime end hour (0-23):", String(config.bedtimeEnd));
				const hardExitStr = await ctx.ui.input("Hard exit hour (0-23):", String(config.hardExitHour));

				if (startStr) {
					const start = parseInt(startStr);
					if (start >= 0 && start <= 23) config.bedtimeStart = start;
				}

				if (endStr) {
					const end = parseInt(endStr);
					if (end >= 0 && end <= 23) config.bedtimeEnd = end;
				}

				if (hardExitStr) {
					const hardExit = parseInt(hardExitStr);
					if (hardExit >= 0 && hardExit <= 23) {
						config.hardExitHour = hardExit;
						config.hasShownHardExitWarning = false;
					}
				}

				ctx.ui.notify(
					`🛏️ Configured:\n  Bedtime: ${config.bedtimeStart}:00 - ${config.bedtimeEnd}:00\n  Hard exit: ${config.hardExitHour}:00`,
					"info",
				);
				updateStatus(ctx);
				return;
			}

			if (command === "disable") {
				config.enabled = false;
				ctx.ui.notify("Pi-Nanny disabled. You're on your own now. 🫡", "warning");
				updateStatus(ctx);
				return;
			}

			if (command === "enable") {
				config.enabled = true;
				config.warningCount = 0;
				ctx.ui.notify("Pi-Nanny re-enabled. Welcome back to responsible coding! 🛏️", "info");
				updateStatus(ctx);
				return;
			}

			if (command === "reset") {
				config.warningCount = 0;
				config.strictMode = false;
				config.snoozeUntil = undefined;
				ctx.ui.notify("Warning counter reset. Fresh start! ✨", "info");
				updateStatus(ctx);
				return;
			}

			ctx.ui.notify(`Unknown command: ${command}`, "error");
		},
	});

	// Register test flag
	pi.registerFlag("nanny-test-time", {
		description: "Test mode: simulate specific hour (0-23)",
		type: "string",
	});

	// Keyboard shortcut: Quick snooze
	pi.registerShortcut("ctrl+shift+s", {
		description: "Quick snooze Pi-Nanny (15 min)",
		handler: async (ctx) => {
			if (isPastHardExit()) {
				ctx.ui.notify(`🚨 Too late! Past ${config.hardExitHour}:00 AM. No snooze allowed!`, "error");
				return;
			}

			if (!isBedtime()) {
				ctx.ui.notify("Not currently in bedtime hours", "info");
				return;
			}

			config.snoozeUntil = Date.now() + 15 * 60000;
			config.warningCount = Math.max(0, config.warningCount - 2);
			ctx.ui.notify("😴 Quick snooze activated (15 min)", "info");
			updateStatus(ctx);
		},
	});
}
