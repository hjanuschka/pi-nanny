#!/bin/bash

echo "🧪 Testing Pi-Nanny Extension"
echo "================================"
echo ""

echo "Test 1: Loading extension at normal time (10 AM)"
echo "Expected: No warnings, extension loads successfully"
pi -e ./pi-nanny-test.ts --nanny-test-time=10 -p "say 'extension loaded'" 2>&1 | grep -i "extension\|error\|warning" || echo "✅ No warnings (good!)"
echo ""

echo "Test 2: Check if extension registers commands"
pi -e ./pi-nanny-test.ts --nanny-test-time=10 -p "list available commands" 2>&1 | grep -i "nanny" && echo "✅ /nanny command registered" || echo "❌ Command not found"
echo ""

echo "Test 3: Simulating bedtime (midnight)"
echo "Expected: Should show bedtime warnings"
timeout 5 pi -e ./pi-nanny-test.ts --nanny-test-time=0 -p "what time is it?" 2>&1 | head -20
echo ""

echo "Test 4: Simulating hard exit (1 AM)"  
echo "Expected: Should trigger shutdown logic"
timeout 5 pi -e ./pi-nanny-test.ts --nanny-test-time=1 -p "test" 2>&1 | head -20
echo ""

echo "================================"
echo "🧪 Manual testing required for full verification"
echo "Run: pi -e ./pi-nanny-test.ts --nanny-test-time=0"
echo "Then try typing prompts to see warnings"
