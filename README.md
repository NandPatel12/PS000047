# Public Feedback System

A comprehensive web-based system for electricity consumers to report issues like power outages, broken poles, safety concerns, and suggest improvements. The system includes both a consumer-facing form and an administrative dashboard for managing and analyzing reports.

## 🚀 Features

### Consumer Features
- **Responsive Report Form**: Easy-to-use form optimized for all devices
- **Real-time Validation**: Instant feedback on form inputs
- **Geolocation Support**: Auto-detect location or manual address entry
- **Priority Levels**: Categorize issues by urgency (Low, Medium, High, Urgent)
- **File Uploads**: Attach photos to help illustrate issues
- **Email Notifications**: Receive updates on report status
- **Reference Tracking**: Unique reference ID for each report

### Administrative Features
- **Dashboard Overview**: Real-time statistics and metrics
- **Report Management**: View, edit, and update all reports
- **Status Tracking**: Update report status (Reported, In Progress, Resolved, Closed)
- **Interactive Map**: Geographic visualization of reports
- **Analytics**: Charts and graphs showing trends and patterns
- **Export Functionality**: Download reports for external analysis
- **User Management**: Admin authentication and role-based access

### Technical Features
- **Modern Tech Stack**: HTML5, CSS3, JavaScript (ES6+), PHP, MySQL
- **Bootstrap 5**: Responsive and mobile-first design
- **DataTables**: Advanced table functionality with search and sorting
- **Chart.js**: Interactive charts and data visualization
- **AJAX**: Seamless form submission without page refresh
- **Security**: Input validation, SQL injection prevention, XSS protection

## 📁 Project Structure

```
hello/
├── frontend/
│   └── index.html                 # Main consumer report form
├── backend/
│   ├── admin/
│   │   ├── dashboard.html         # Admin dashboard
│   │   └── login.html            # Admin login page
│   ├── submit_report.php         # Form submission handler
│   └── confirmation.php          # Success confirmation page
├── assets/
│   ├── css/
│   │   └── style.css            # Custom styles
│   └── js/
│       ├── form-validation.js    # Form validation logic
│       ├── geolocation.js       # Location detection
│       ├── main.js              # General functionality
│       └── admin-dashboard.js   # Admin dashboard logic
├── includes/
│   └── config.php               # Database configuration
├── database_setup.sql           # Database schema
└── README.md                    # This file
```

## 🛠️ Installation & Setup

### Prerequisites
- Web server (Apache/Nginx)
- PHP 7.4 or higher
- MySQL 5.7 or higher
- Modern web browser

### Step 1: Download and Extract
1. Download the project files
2. Extract to your web server directory (e.g., `htdocs`, `www`, or `public_html`)

### Step 2: Database Setup
1. Create a MySQL database named `public_feedback_system`
2. Import the database schema:
   ```sql
   mysql -u your_username -p public_feedback_system < database_setup.sql
   ```
   Or run the SQL commands from `database_setup.sql` in your MySQL client

### Step 3: Configure Database Connection
1. Open `includes/config.php`
2. Update the database configuration:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'public_feedback_system');
   define('DB_USER', 'your_database_username');
   define('DB_PASS', 'your_database_password');
   ```

### Step 4: Set Permissions
Ensure the web server has read/write permissions:
```bash
chmod -R 755 /path/to/your/project
chmod -R 777 /path/to/your/project/uploads (if created)
```

### Step 5: Access the System
- **Public Form**: `http://your-domain.com/frontend/index.html`
- **Admin Login**: `http://your-domain.com/backend/admin/login.html`

## 🔐 Default Admin Credentials

For demonstration purposes, use these credentials:
- **Username**: `admin`
- **Password**: `admin123`

**⚠️ IMPORTANT**: Change these credentials immediately in a production environment!

## 📱 Usage Guide

### For Consumers

1. **Visit the Report Form**
   - Navigate to the public form page
   - Fill out the required information

2. **Select Issue Type**
   - Choose from: Power Outage, Broken Pole, Damaged Wire, Safety Concern, Billing Issue, Service Improvement, Other

3. **Set Priority Level**
   - **Urgent**: Immediate safety concerns or major outages
   - **High**: Significant service disruption
   - **Medium**: Moderate issues affecting service quality
   - **Low**: Minor concerns or improvement suggestions

4. **Provide Details**
   - Enter a detailed description (minimum 20 characters)
   - Add location information (address or use auto-detection)
   - Optionally provide contact information

5. **Submit Report**
   - Review information and submit
   - Save the reference ID for tracking

### For Administrators

1. **Login to Dashboard**
   - Use admin credentials to access the dashboard
   - View real-time statistics and recent reports

2. **Manage Reports**
   - View all reports in the "All Reports" section
   - Update status as work progresses
   - Add admin notes and assign to team members

3. **Monitor Analytics**
   - View charts showing report trends
   - Analyze patterns by type, priority, and location
   - Generate reports for management

4. **Geographic View**
   - Use the map view to see report locations
   - Identify problem areas and clusters

## 🔧 Configuration Options

### Auto-refresh Settings
- Dashboard auto-refreshes every 60 seconds by default
- Adjustable in admin settings (30s, 1m, 5m, or manual only)

### Email Notifications
- Configure SMTP settings in `includes/config.php`
- Enable/disable customer notifications
- Set up admin alerts for urgent issues

### File Upload Settings
- Maximum 5 files per report
- 5MB file size limit per file
- Supported formats: JPG, PNG, GIF, WebP

## 🚨 Emergency Procedures

### For Urgent Issues
- System automatically flags urgent and high-priority reports
- Admin notifications are triggered immediately
- Emergency contact information is displayed prominently

### Backup and Recovery
- Regular database backups recommended
- Store uploaded files in a separate backup location
- Test recovery procedures periodically

## 🛡️ Security Features

### Input Validation
- Server-side validation for all form inputs
- XSS prevention through proper escaping
- File upload restrictions and validation

### Database Security
- Prepared statements prevent SQL injection
- Password hashing for admin accounts
- Session management for admin authentication

### Access Control
- Role-based access (Admin, Moderator, Viewer)
- IP-based restrictions (configurable)
- Session timeout for inactive users

## 📊 Performance Optimization

### Database Optimization
- Proper indexes on frequently queried columns
- Query optimization for large datasets
- Database connection pooling

### Frontend Optimization
- Minified CSS and JavaScript (for production)
- Image optimization and compression
- Browser caching headers

### Monitoring
- Error logging and monitoring
- Performance metrics tracking
- Database query analysis

## 🔄 API Integration (Future Enhancement)

The system is designed to support API integration:
- RESTful endpoints for mobile app integration
- Webhook support for external notifications
- Integration with GIS systems
- Third-party service integration (SMS, email providers)

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check database credentials in `config.php`
   - Ensure MySQL service is running
   - Verify database exists and user has proper permissions

2. **Form Submission Fails**
   - Check PHP error logs
   - Verify file permissions
   - Ensure all required fields are properly validated

3. **Geolocation Not Working**
   - Requires HTTPS for location access
   - User must grant permission
   - Fallback to manual address entry

4. **Admin Dashboard Not Loading**
   - Check JavaScript console for errors
   - Verify all script files are accessible
   - Clear browser cache

### Debug Mode
Enable debug mode by setting in `config.php`:
```php
ini_set('display_errors', 1);
error_reporting(E_ALL);
```

## 📞 Support

### Getting Help
- Check the troubleshooting section above
- Review error logs for specific issues
- Ensure all requirements are met

### Feature Requests
This system is designed to be extensible. Common enhancement requests:
- Mobile app integration
- SMS notifications
- Advanced reporting features
- Multi-language support
- Custom workflow management

## 📄 License

This project is provided as-is for educational and demonstration purposes. Please review and comply with all applicable licenses for third-party components used (Bootstrap, jQuery, Chart.js, etc.).

## 🏗️ Development

### Contributing
1. Follow the existing code structure
2. Test all functionality thoroughly
3. Document new features and changes
4. Ensure cross-browser compatibility

### Coding Standards
- Use semantic HTML5 elements
- Follow Bootstrap conventions for CSS
- Use modern JavaScript (ES6+) features
- Implement proper error handling
- Add comments for complex logic

## 🚀 Deployment

### Production Checklist
- [ ] Change default admin credentials
- [ ] Configure proper database credentials
- [ ] Set up SSL certificate (HTTPS)
- [ ] Configure email server settings
- [ ] Set up regular database backups
- [ ] Configure error logging
- [ ] Test all functionality
- [ ] Set up monitoring and alerts

### Server Requirements
- **Minimum**: 512MB RAM, 1GB storage
- **Recommended**: 1GB+ RAM, 5GB+ storage
- **PHP Extensions**: PDO, MySQL, GD (for image processing)
- **Web Server**: Apache 2.4+ or Nginx 1.14+

---

## 📋 Quick Start Checklist

1. ✅ Download and extract files
2. ✅ Create MySQL database
3. ✅ Import database schema
4. ✅ Configure database connection
5. ✅ Set file permissions
6. ✅ Test public form submission
7. ✅ Test admin dashboard access
8. ✅ Customize settings as needed

**Need help?** Review the troubleshooting section or check the error logs for specific issues.

---

*Built with modern web technologies for reliability, security, and ease of use.*