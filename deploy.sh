#!/bin/bash
set -e
cd /home/platform/manna

echo "Pulling latest changes..."
git pull origin main

echo "Installing dependencies..."
npm ci --production=false

echo "Building..."
npm run build

echo "Restarting service..."
sudo systemctl restart manna

echo "Deployed at $(date)"
sudo systemctl status manna --no-pager | grep Active
