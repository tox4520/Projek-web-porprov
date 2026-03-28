#!/bin/bash

echo "========================================"
echo "Checking Deployment Configuration"
echo "========================================"
echo ""

# Check 1: DATABASE_URL
echo "1. Checking DATABASE_URL in .env..."
if grep -q "DATABASE_URL=file:/home/z" .env 2>/dev/null; then
    echo "   ❌ ERROR: DATABASE_URL uses absolute path!"
    echo "   Current: $(grep DATABASE_URL .env)"
    echo "   Should be: DATABASE_URL=file:./db/custom.db"
    echo ""
    read -p "Fix DATABASE_URL automatically? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        sed -i 's|DATABASE_URL=file:/home/z/.*|DATABASE_URL=file:./db/custom.db|g' .env
        echo "   ✅ DATABASE_URL fixed!"
    fi
else
    echo "   ✅ DATABASE_URL looks good"
fi
echo ""

# Check 2: .env file exists
echo "2. Checking .env file..."
if [ -f .env ]; then
    echo "   ✅ .env file exists"
else
    echo "   ❌ ERROR: .env file not found!"
    echo "   Please create .env file from .env.production"
fi
echo ""

# Check 3: Node version
echo "3. Checking Node.js version..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "   ✅ Node.js installed: $NODE_VERSION"
    # Check if version is 18 or higher
    MAJOR_VERSION=$(echo $NODE_VERSION | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$MAJOR_VERSION" -lt 18 ]; then
        echo "   ⚠️  WARNING: Node.js version 18+ recommended"
    fi
else
    echo "   ❌ ERROR: Node.js not found!"
fi
echo ""

# Check 4: next.config.ts
echo "4. Checking next.config.ts..."
if grep -q "output.*standalone" next.config.ts 2>/dev/null; then
    echo "   ✅ Standalone output configured"
else
    echo "   ❌ ERROR: Standalone output not configured!"
    echo "   Add 'output: \"standalone\"' to next.config.ts"
fi
echo ""

# Check 5: Build directory
echo "5. Checking build directory..."
if [ -d ".next/standalone" ]; then
    echo "   ✅ Build directory exists"
else
    echo "   ⚠️  WARNING: Build directory not found"
    echo "   Run: bun run build"
fi
echo ""

# Check 6: Prisma client
echo "6. Checking Prisma Client..."
if [ -d "node_modules/.prisma" ]; then
    echo "   ✅ Prisma Client generated"
else
    echo "   ⚠️  WARNING: Prisma Client not generated"
    echo "   Run: bun run db:generate"
fi
echo ""

# Check 7: Database
echo "7. Checking database file..."
if [ -f "db/custom.db" ]; then
    echo "   ✅ Database file exists"
else
    echo "   ⚠️  WARNING: Database file not found"
    echo "   Run: bun run db:push"
fi
echo ""

# Check 8: Public folder
echo "8. Checking public folder..."
if [ -d "public" ]; then
    echo "   ✅ Public folder exists"
else
    echo "   ❌ ERROR: Public folder not found!"
fi
echo ""

echo "========================================"
echo "Check Complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo "1. Fix any errors above"
echo "2. Run: bun run build"
echo "3. Upload to Hostinger following HOSTINGER_DEPLOYMENT.md"
echo "4. On Hostinger, run: npx prisma db push"
echo ""
