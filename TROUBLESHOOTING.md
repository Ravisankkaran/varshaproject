# Troubleshooting Network Errors

## If you see "Network Error":

### 1. Make sure Django server is running:
```bash
cd varshaproject
venv\Scripts\Activate.ps1
python manage.py runserver
```

The server should start on `http://127.0.0.1:8000`

### 2. Make sure React app is running:
```bash
cd frontend
npm run dev
```

The app should start on `http://localhost:3000`

### 3. Check if API is accessible:
Open browser and go to: `http://127.0.0.1:8000/api/cars/`

You should see JSON response or an empty list `[]`

### 4. Check browser console:
- Press F12 to open developer tools
- Go to Console tab
- Look for any error messages
- Check Network tab to see if requests are being made

### 5. Common issues:
- **Port conflict**: Make sure port 8000 is not used by another application
- **Firewall**: Windows Firewall might be blocking the connection
- **CORS**: Already configured, but if issues persist, check browser console for CORS errors

### 6. Test API directly:
You can test the registration endpoint using curl or Postman:
```bash
curl -X POST http://127.0.0.1:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"testpass123\"}"
```

