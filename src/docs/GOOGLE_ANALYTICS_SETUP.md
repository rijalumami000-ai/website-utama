# Google Analytics 4 (GA4) Setup Guide

## 1. Account Creation
1. Visit [Google Analytics](https://analytics.google.com/).
2. Click "Start measuring" or go to Admin > Create Account.
3. Name your account and configure data sharing settings.

## 2. Property Configuration
1. Enter a Property Name (e.g., "Pesantren Al-Hamid Website").
2. Select your reporting time zone and currency.
3. Fill in your business details.

## 3. Data Stream Setup
1. Choose "Web" as your platform.
2. Enter your website URL and Stream Name.
3. Click "Create stream".
4. Copy the **Measurement ID** (e.g., `G-1Y6FP02G5N`).

## 4. Environment Configuration
Create or update the `.env.local` file in the root of your project with the following line: