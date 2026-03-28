#!/bin/bash

# Production Setup Script for Hostinger
# This script sets up the database and initializes required data

echo "🚀 Starting production setup..."

# Create db directory if it doesn't exist
echo "📁 Creating db directory..."
mkdir -p db

# Generate Prisma Client
echo "📦 Generating Prisma Client..."
bun run prisma generate

# Push schema to database (will create db file if it doesn't exist)
echo "💾 Pushing database schema..."
bun run prisma db push

# Seed initial data (including cabors)
echo "🌱 Seeding initial data..."
curl -X POST https://$HOST/api/init-data

echo "✅ Production setup complete!"
echo "📝 Database created at: db/custom.db"
