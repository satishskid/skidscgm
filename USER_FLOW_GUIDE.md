# Child Growth Monitor - Complete User Flow & Testing Guide

## 🚀 Quick Start

### Access the Application
- **Frontend URL**: http://localhost:5173/
- **Backend API**: http://localhost:3000/

---

## 👥 Demo User Accounts

### 1. **Admin Users**
```
Email: admin@cgm.com
Password: AdminPass123!
Role: System Administrator
```

### 2. **Community Health Workers (CHW)**
```
# CHW 1 - Kenya
Email: chw1@community.ke
Password: Demo123!
Name: Mary Wanjiku
Location: Kenya

# CHW 2 - Kenya  
Email: chw2@community.ke
Password: Demo123!
Name: John Kiprotich
Location: Kenya

# CHW 3 - Uganda
Email: chw3@community.ug
Password: Demo123!
Name: Agnes Nalubega
Location: Uganda

# CHW 4 - Tanzania
Email: chw4@community.tz
Password: Demo123!
Name: Hassan Mwalimu
Location: Tanzania

# CHW 5 - Kenya
Email: chw5@community.ke
Password: Demo123!
Name: Faith Achieng
Location: Kenya
```

### 3. **Supervisors**
```
Email: supervisor@cgm.com
Password: SuperPass123!
Role: Field Supervisor
```

### 4. **Sponsors (Program Funders)**
```
# UNICEF Sponsor
Email: sponsor1@unicef.org
Password: Demo123!
Name: Dr. Sarah Johnson
Organization: UNICEF

# World Vision Sponsor
Email: sponsor2@worldvision.org
Password: Demo123!
Name: Michael Chen
Organization: World Vision

# Save the Children Sponsor
Email: sponsor3@savechildren.org
Password: Demo123!
Name: Dr. Amina Hassan
Organization: Save the Children
```

### 5. **Healthcare Providers**
```
# Provider 1 - Kenya
Email: provider1@healthcenter.ke
Password: Demo123!
Name: Dr. Grace Mwangi
Facility: Nairobi Health Center

# Provider 2 - Uganda
Email: provider2@clinic.ug
Password: Demo123!
Name: Dr. James Okello
Facility: Kampala Clinic

# Provider 3 - Tanzania
Email: provider3@hospital.tz
Password: Demo123!
Name: Dr. Peter Msangi
Facility: Dar es Salaam Hospital
```

---

## 📊 Demo Data Overview

### Programs Available
1. **UNICEF Nutrition Program Kenya** (15 children)
2. **World Vision Uganda Initiative** (4 children)
3. **Save the Children Tanzania Project** (3 children)
4. **Indian Child Health Initiative** (15 Indian children)

### Children Demographics
- **Total Children**: 37 (22 African + 15 Indian)
- **Age Groups**: 6 months to 5 years
- **Geographic Distribution**:
  - African children: Kenya, Uganda, Tanzania
  - Indian children: Mumbai, Delhi, Bangalore, Chennai, Hyderabad, and other major cities
- **Nutritional Status Distribution**:
  - Normal: 29 children (78%)
  - Moderate Malnutrition: 5 children (14%)
  - Severe Malnutrition: 2 children (5%)
  - At Risk: 1 child (3%)

### Sample Children for Testing

#### African Children

#### **Normal Growth Cases**
- **Aisha Kamau** (6 months) - Excellent progress
- **Gloria Chebet** (2 years) - Above average growth
- **Grace Nalubega** (1 year) - Steady normal development
- **Mercy Achieng** (2 years) - Consistent healthy growth

#### **Moderate Malnutrition Cases**
- **Brian Otieno** (7 months) - Improving with intervention
- **Felix Mutua** (1 year) - Borderline, needs monitoring
- **Samuel Mwalimu** (1 year) - Mild malnutrition detected
- **Nathan Kimaro** (1.5 years) - Mild stunting

#### **Severe Malnutrition Cases**
- **Cynthia Muthoni** (8 months) - Critical case, therapeutic feeding
- **David Kiprotich** (2.5 years) - Concerning weight loss trend

#### **Recovery Success Stories**
- **Amara Wanjiku** (1.5 years) - Recovered from moderate to normal
- **Daniel Kipchoge** (1.5 years) - Excellent recovery progress

#### **Indian Children (WHO Growth Standards Applied)**
- **Aarav Sharma** (3.7 years, Mumbai) - Normal growth
- **Ananya Patel** (4.3 years, Ahmedabad) - Good growth
- **Arjun Singh** (5.1 years, Delhi) - Normal growth
- **Diya Gupta** (3.5 years, Bangalore) - Normal growth
- **Vihaan Agarwal** (5.4 years, Kolkata) - Good growth
- **Ayaan Sinha** (5.6 years, Patna) - Good growth
- **Ishaan Kumar** (4.8 years, Chennai) - Normal growth
- **Kavya Reddy** (3.9 years, Hyderabad) - Good growth
- **Rohan Joshi** (4.5 years, Pune) - Normal growth
- **Saanvi Iyer** (3.2 years, Kochi) - Normal growth
- **Aditya Mishra** (5.2 years, Lucknow) - Good growth
- **Priya Nair** (4.1 years, Thiruvananthapuram) - Normal growth
- **Karthik Raman** (3.8 years, Coimbatore) - Normal growth
- **Meera Bhatt** (4.7 years, Surat) - Good growth
- **Aryan Malhotra** (5.3 years, Chandigarh) - Normal growth

**Note**: All measurements use WHO Child Growth Standards, which are internationally recognized and applicable to children from all ethnic backgrounds, including Indian populations.

## WHO Growth Charts and Indian Demographics

### Applicability to Indian Children

The WHO Child Growth Standards are **applicable and recommended** for Indian children, particularly those under 5 years of age. Here's what you need to know:

#### **WHO Standards for Indian Children**
- **Under 5 years**: WHO growth standards are officially recommended by the Indian Academy of Pediatrics (IAP)
- **Universal applicability**: WHO standards represent optimal growth under ideal conditions for all ethnicities
- **Evidence-based**: Developed from a multi-country study including diverse populations

#### **Population-Specific Considerations**
- **Weight-for-height patterns**: Indian children may show slightly different weight-for-height ratios
- **"Thin-fat" phenotype**: Indian children may have lower muscle mass but similar fat distribution
- **Genetic factors**: Some variation in growth velocity, but overall patterns follow WHO standards

#### **Clinical Implications**
- **Diagnosis accuracy**: WHO standards remain the gold standard for identifying malnutrition
- **Growth monitoring**: Effective for tracking growth trends and interventions
- **Public health**: Used in national nutrition programs across India

#### **Research Findings**
- Studies show WHO standards are sensitive for detecting growth disorders in Indian children
- Slight differences in Z-scores don't affect clinical decision-making
- WHO standards help maintain international comparability

#### **System Implementation**
- All growth calculations use WHO reference data
- Z-scores computed using WHO algorithms
- Nutritional status classifications follow WHO criteria
- Growth charts display WHO percentile curves

**Conclusion**: The Child Growth Monitor system correctly applies WHO standards to all children, including those of Indian origin, ensuring accurate growth assessment and international compatibility.

---

## 🔄 Complete User Flow Testing

### **1. CHW (Community Health Worker) Flow**

#### Login as CHW
1. Go to http://localhost:5173/
2. Use any CHW credentials (e.g., `chw1@community.ke` / `Demo123!`)
3. Click "Demo as Health Worker" or enter credentials manually

#### Dashboard Overview
- View assigned children count
- See recent measurements
- Check alerts for at-risk children
- Review program statistics

#### Record New Measurement
1. Navigate to "Measure" or "New Measurement"
2. Select a child from your assigned list
3. Enter measurements:
   - **Height**: 65-90 cm (depending on age)
   - **Weight**: 6-15 kg (depending on age)
   - **MUAC**: 11-16 cm
   - **Notes**: Observations about child's condition
4. Take/upload photo (optional)
5. Submit measurement
6. Review calculated Z-scores and nutritional status

#### View Child History
1. Go to "Children" or "History"
2. Select a child (try "Amara Wanjiku" for good progression)
3. View growth charts:
   - Height-for-age
   - Weight-for-age
   - Weight-for-height
   - MUAC trends
4. Review measurement history
5. Check nutritional status changes over time

#### Test Alert System
1. Select a child with severe malnutrition (e.g., "Cynthia Muthoni")
2. Record a concerning measurement
3. Verify alert generation
4. Check referral recommendations

### **2. Supervisor Flow**

#### Login as Supervisor
1. Use `supervisor@cgm.com` / `SuperPass123!`
2. Access supervisor dashboard

#### Monitor CHW Performance
1. View CHW activity reports
2. Check measurement frequency by CHW
3. Review data quality indicators
4. Identify CHWs needing support

#### Program Oversight
1. View program-wide statistics
2. Generate reports by:
   - Time period
   - Geographic area
   - Nutritional status
   - Age groups
3. Export data for analysis

#### Quality Assurance
1. Review flagged measurements
2. Validate data quality
3. Approve or request corrections
4. Monitor compliance rates

### **3. Healthcare Provider Flow**

#### Login as Provider
1. Use any provider credentials (e.g., `provider1@healthcenter.ke` / `Demo123!`)
2. Access provider dashboard

#### Review Referrals
1. Check children referred by CHWs
2. View detailed measurement history
3. Review growth charts and trends
4. Access clinical notes

#### Clinical Assessment
1. Select a referred child (e.g., "David Kiprotich")
2. Review complete medical history
3. Add clinical notes and treatment plans
4. Update referral status
5. Provide feedback to CHW

#### Treatment Monitoring
1. Track children under treatment
2. Monitor recovery progress
3. Adjust treatment protocols
4. Schedule follow-up visits

### **4. Sponsor Flow**

#### Login as Sponsor
1. Use any sponsor credentials (e.g., `sponsor1@unicef.org` / `Demo123!`)
2. Access sponsor dashboard

#### Program Monitoring
1. View program overview and statistics
2. Check enrollment numbers and trends
3. Review nutritional outcomes
4. Monitor budget utilization

#### Impact Assessment
1. Generate impact reports
2. View before/after comparisons
3. Analyze program effectiveness
4. Export data for donors

#### Resource Planning
1. Identify high-need areas
2. Plan resource allocation
3. Set program targets
4. Monitor achievement rates

### **5. Admin Flow**

#### Login as Admin
1. Use `admin@cgm.com` / `AdminPass123!`
2. Access admin dashboard

#### User Management
1. Create new users (CHWs, providers, supervisors)
2. Assign roles and permissions
3. Manage user access
4. Reset passwords

#### Program Management
1. Create new programs
2. Assign providers to programs
3. Set program parameters
4. Monitor program status

#### System Administration
1. View system health metrics
2. Monitor data quality
3. Generate system reports
4. Manage system settings

---

## 🧪 Comprehensive Testing Scenarios

### **Scenario 1: New Child Enrollment**
1. Login as CHW (`chw1@community.ke`)
2. Navigate to "Add Child" or "Register Child"
3. Enter child details:
   - Name: Test Child
   - DOB: Recent date (6-24 months ago)
   - Gender: Select appropriate
   - Guardian info: Test guardian details
   - Program: Select available program
4. Save and verify child appears in your list
5. Record initial baseline measurement

### **Scenario 2: Growth Monitoring Over Time**
1. Select "Amara Wanjiku" (shows good progression)
2. View measurement history (3 measurements showing improvement)
3. Check growth charts:
   - Notice upward trend in all indicators
   - Z-scores improving from -2.1 to -1.5
   - Status change from moderate malnutrition to normal
4. Generate growth report

### **Scenario 3: Critical Case Management**
1. Select "Cynthia Muthoni" (severe malnutrition case)
2. Review concerning measurements:
   - Z-scores below -2.5
   - MUAC below 11.5 cm
   - Weight loss trend
3. Check alert notifications
4. Verify referral recommendations
5. Test escalation workflow

### **Scenario 4: Multi-User Collaboration**
1. **CHW**: Record concerning measurement for "David Kiprotich"
2. **System**: Generate automatic referral
3. **Provider**: Login and review referral
4. **Provider**: Add clinical notes and treatment plan
5. **Supervisor**: Monitor case progress
6. **Sponsor**: View program impact metrics

### **Scenario 5: Data Analytics & Reporting**
1. Login as Supervisor or Sponsor
2. Generate reports for:
   - Last 30 days activity
   - Nutritional status distribution
   - CHW performance metrics
   - Program effectiveness
3. Export data in different formats
4. Create visualizations and charts

### **Scenario 6: Mobile Workflow Simulation**
1. Login as CHW on mobile device
2. Navigate to field measurement entry
3. Test offline capability (if implemented)
4. Record measurements with photos
5. Sync data when connection available

---

## 🔍 Key Features to Test

### **Growth Monitoring**
- [ ] WHO Z-score calculations
- [ ] Growth chart generation
- [ ] Trend analysis
- [ ] Alert thresholds
- [ ] Nutritional status classification

### **Data Management**
- [ ] Child registration
- [ ] Measurement recording
- [ ] Data validation
- [ ] Historical tracking
- [ ] Data export/import

### **User Management**
- [ ] Role-based access control
- [ ] User authentication
- [ ] Permission management
- [ ] Multi-organization support
- [ ] User activity tracking

### **Reporting & Analytics**
- [ ] Dashboard metrics
- [ ] Custom report generation
- [ ] Data visualization
- [ ] Export functionality
- [ ] Real-time updates

### **Clinical Workflow**
- [ ] Referral system
- [ ] Case management
- [ ] Treatment tracking
- [ ] Follow-up scheduling
- [ ] Clinical notes

### **Program Management**
- [ ] Multi-program support
- [ ] Resource allocation
- [ ] Performance monitoring
- [ ] Impact assessment
- [ ] Budget tracking

---

## 🚨 Test Cases for Edge Scenarios

### **Data Validation**
1. Try entering invalid measurements (negative values, extreme values)
2. Test date validation (future dates, impossible ages)
3. Verify required field validation
4. Test duplicate child prevention

### **Performance Testing**
1. Load test with multiple concurrent users
2. Test with large datasets (1000+ children)
3. Verify response times for reports
4. Test mobile performance on slow connections

### **Security Testing**
1. Test unauthorized access attempts
2. Verify data privacy controls
3. Test session management
4. Verify audit trail functionality

### **Integration Testing**
1. Test API endpoints with different user roles
2. Verify database consistency
3. Test backup and recovery
4. Verify data synchronization

---

## 📱 Mobile Testing Checklist

- [ ] Responsive design on different screen sizes
- [ ] Touch-friendly interface elements
- [ ] Camera integration for photos
- [ ] Offline data entry capability
- [ ] GPS location capture
- [ ] Battery optimization
- [ ] Network connectivity handling

---

## 🎯 Success Metrics

### **Functional Success**
- All user roles can login successfully
- Measurements can be recorded and saved
- Growth charts display correctly
- Alerts trigger appropriately
- Reports generate without errors

### **Performance Success**
- Page load times < 3 seconds
- API response times < 1 second
- Mobile interface responsive
- No data loss during operations

### **User Experience Success**
- Intuitive navigation
- Clear error messages
- Consistent UI/UX across roles
- Accessible design compliance

---

## 🔧 Troubleshooting

### **Common Issues**
1. **Login Problems**: Verify credentials match exactly (case-sensitive)
2. **Missing Data**: Check if demo data was loaded properly
3. **Slow Performance**: Verify both frontend and backend are running
4. **Chart Issues**: Check if measurement data exists for selected child

### **Reset Demo Data**
If you need to reset the demo data:
```bash
cd /Users/spr/cgmlite/child-growth-monitor/backend
psql -d child_growth_monitor -f demo_data.sql
psql -d child_growth_monitor -f additional_demo_data.sql
```

---

## 📞 Support

For technical issues or questions about the testing process:
1. Check browser console for JavaScript errors
2. Review backend logs for API errors
3. Verify database connectivity
4. Ensure all services are running properly

**Happy Testing! 🎉**