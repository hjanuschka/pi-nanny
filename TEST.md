# Pi-Nanny Testing Guide

## Test Version

Use `pi-nanny-test.ts` which includes test commands to simulate different times.

## Quick Test Methods

### Method 1: Using CLI Flag (Easiest)

```bash
# Simulate midnight (bedtime start - should warn)
pi -e ./pi-nanny-test.ts --nanny-test-time=0

# Simulate 1 AM (hard exit - should force quit)
pi -e ./pi-nanny-test.ts --nanny-test-time=1

# Simulate 10 AM (normal hours - no warnings)
pi -e ./pi-nanny-test.ts --nanny-test-time=10
```

### Method 2: Using Test Commands (Inside Pi)

Start pi normally:
```bash
pi -e ./pi-nanny-test.ts
```

Then inside pi:
```bash
# Simulate bedtime (midnight)
/nanny test bedtime

# Simulate hard exit (1 AM)
/nanny test hardexit

# Reset to real time
/nanny test normal
```

## Test Scenarios

### 1. Test Bedtime Warning (Midnight)
```bash
pi -e ./pi-nanny-test.ts --nanny-test-time=0
```

**Expected behavior:**
- Status shows: `🧪 TEST MODE (hour=0) 🌙 Bedtime!`
- On startup: Warning "Starting Pi late at night? Don't stay up too long! 🌙"
- On each prompt: Gentle nag message like "💤 Your bed misses you."

**Try:**
- Type any prompt → See warning
- Type 5+ prompts → Strict mode activates
- Press `Ctrl+Shift+S` → Quick snooze

### 2. Test Hard Exit (1 AM)
```bash
pi -e ./pi-nanny-test.ts --nanny-test-time=1
```

**Expected behavior:**
- Status shows: `🧪 TEST MODE (hour=1) 🚨 HARD EXIT - Shutting down soon!`
- Immediately shows 30-second countdown dialog with random message
- If you try to type: Blocks and starts shutdown
- No snooze allowed

**Expected messages (random):**
- "Good night sucker! 😴"
- "Git commit yourself to bed. NOW. 🛏️"
- "404: Wakefulness not found. Redirecting to sleep. 🌙"

### 3. Test Snooze Prevention
```bash
pi -e ./pi-nanny-test.ts --nanny-test-time=1
```

Try:
```
/nanny snooze 30
```

**Expected:** Error message "🚨 Too late! It's past 1:00 AM. No snooze allowed!"

### 4. Test Progressive Warnings

```bash
pi -e ./pi-nanny-test.ts --nanny-test-time=0
```

Then send 6 prompts in a row:

**Expected:**
- Prompts 1-2: Gentle warnings ("💤 Your bed misses you")
- Prompts 3-4: Firm warnings ("🚨 Seriously, it's bedtime")
- Prompt 5: "🚨 Strict mode activated"
- Prompt 6+: Blocking dialog with timeout

### 5. Test Status Line

The footer should show different states:

```bash
# Normal time (no status)
pi -e ./pi-nanny-test.ts --nanny-test-time=10

# Bedtime (warning)
pi -e ./pi-nanny-test.ts --nanny-test-time=0

# Hard exit (critical)
pi -e ./pi-nanny-test.ts --nanny-test-time=1
```

### 6. Test Configuration

Inside pi:
```bash
/nanny                    # Show status
/nanny config             # Configure hours
/nanny snooze 15          # Snooze for 15 min
/nanny disable            # Turn off
/nanny enable             # Turn back on
/nanny reset              # Reset warnings
```

### 7. Test Keyboard Shortcut

While in bedtime mode:
1. Press `Ctrl+Shift+S`
2. Should show "😴 Quick snooze activated (15 min)"
3. Status updates to show snooze countdown

## Manual Testing Checklist

- [ ] Bedtime warning shows on startup
- [ ] Status line updates correctly
- [ ] Gentle warnings appear on prompts
- [ ] Strict mode activates after 5 warnings
- [ ] Blocking dialog appears in strict mode
- [ ] Hard exit triggers at 1 AM
- [ ] Random exit message is funny
- [ ] 30-second countdown works
- [ ] Snooze works before hard exit
- [ ] Snooze blocked after hard exit
- [ ] `Ctrl+Shift+S` quick snooze works
- [ ] `/nanny` commands work
- [ ] Test mode indicator shows in status
- [ ] Can switch back to real time

## Production Testing

To test with real time, modify your bedtime hours:

```bash
pi -e ./pi-nanny.ts
```

Inside pi:
```bash
/nanny config
# Set bedtime start to current hour - 1
# Set hard exit to current hour + 1
```

## Demo Video Script

1. Start with normal time (no warnings)
2. `/nanny test bedtime` → See warnings
3. Send 5 prompts → Strict mode
4. Try snooze → Works
5. `/nanny test hardexit` → SHUTDOWN
6. Show random exit message

## Notes

- Test version adds `🧪 TEST MODE` indicator to status
- All functionality is identical to production version
- Test commands only available in `pi-nanny-test.ts`
- Production `pi-nanny.ts` uses real time only
