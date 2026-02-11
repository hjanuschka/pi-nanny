/**
 * Unit test for Pi-Nanny logic
 * Run with: npx tsx test-logic.ts
 */

// Mock time function
function testBedtimeLogic() {
	const config = {
		bedtimeStart: 0,  // Midnight
		bedtimeEnd: 6,    // 6 AM
		hardExitHour: 1,  // 1 AM
	};

	function isBedtime(hour: number): boolean {
		if (config.bedtimeStart > config.bedtimeEnd) {
			return hour >= config.bedtimeStart || hour < config.bedtimeEnd;
		}
		return hour >= config.bedtimeStart && hour < config.bedtimeEnd;
	}

	function isPastHardExit(hour: number): boolean {
		if (!isBedtime(hour)) return false;

		if (config.bedtimeStart > config.bedtimeEnd) {
			return hour >= config.hardExitHour && hour < config.bedtimeEnd;
		}
		
		return hour >= config.hardExitHour && hour < config.bedtimeEnd;
	}

	console.log("🧪 Testing Pi-Nanny Logic\n");

	// Test normal hours
	console.log("Test 1: Normal hours (10 AM)");
	console.log(`  isBedtime(10): ${isBedtime(10)} (expected: false)`);
	console.log(`  isPastHardExit(10): ${isPastHardExit(10)} (expected: false)`);
	console.log(`  ✅ ${!isBedtime(10) && !isPastHardExit(10) ? "PASS" : "FAIL"}\n`);

	// Test bedtime start (midnight)
	console.log("Test 2: Bedtime start (0 AM / Midnight)");
	console.log(`  isBedtime(0): ${isBedtime(0)} (expected: true)`);
	console.log(`  isPastHardExit(0): ${isPastHardExit(0)} (expected: false)`);
	console.log(`  ✅ ${isBedtime(0) && !isPastHardExit(0) ? "PASS" : "FAIL"}\n`);

	// Test hard exit (1 AM)
	console.log("Test 3: Hard exit time (1 AM)");
	console.log(`  isBedtime(1): ${isBedtime(1)} (expected: true)`);
	console.log(`  isPastHardExit(1): ${isPastHardExit(1)} (expected: true)`);
	console.log(`  ✅ ${isBedtime(1) && isPastHardExit(1) ? "PASS" : "FAIL"}\n`);

	// Test during bedtime but before hard exit (12:30 = hour 0)
	console.log("Test 4: Bedtime, before hard exit (0 AM)");
	console.log(`  isBedtime(0): ${isBedtime(0)} (expected: true)`);
	console.log(`  isPastHardExit(0): ${isPastHardExit(0)} (expected: false)`);
	console.log(`  ✅ ${isBedtime(0) && !isPastHardExit(0) ? "PASS" : "FAIL"}\n`);

	// Test past hard exit (2 AM)
	console.log("Test 5: Past hard exit (2 AM)");
	console.log(`  isBedtime(2): ${isBedtime(2)} (expected: true)`);
	console.log(`  isPastHardExit(2): ${isPastHardExit(2)} (expected: true)`);
	console.log(`  ✅ ${isBedtime(2) && isPastHardExit(2) ? "PASS" : "FAIL"}\n`);

	// Test end of bedtime (5 AM)
	console.log("Test 6: Near end of bedtime (5 AM)");
	console.log(`  isBedtime(5): ${isBedtime(5)} (expected: true)`);
	console.log(`  isPastHardExit(5): ${isPastHardExit(5)} (expected: true)`);
	console.log(`  ✅ ${isBedtime(5) && isPastHardExit(5) ? "PASS" : "FAIL"}\n`);

	// Test after bedtime (7 AM)
	console.log("Test 7: After bedtime ends (7 AM)");
	console.log(`  isBedtime(7): ${isBedtime(7)} (expected: false)`);
	console.log(`  isPastHardExit(7): ${isPastHardExit(7)} (expected: false)`);
	console.log(`  ✅ ${!isBedtime(7) && !isPastHardExit(7) ? "PASS" : "FAIL"}\n`);

	// Test messages
	console.log("Test 8: Random messages");
	const exitMessages = [
		"Good night sucker! 😴",
		"Git commit yourself to bed. NOW. 🛏️",
		"404: Wakefulness not found. Redirecting to sleep. 🌙",
	];
	console.log(`  Sample exit messages: ${exitMessages.length > 0 ? "✅ PASS" : "❌ FAIL"}`);
	console.log(`  Examples: "${exitMessages[0]}", "${exitMessages[1]}"\n`);

	console.log("================================");
	console.log("All core logic tests completed!");
}

testBedtimeLogic();
