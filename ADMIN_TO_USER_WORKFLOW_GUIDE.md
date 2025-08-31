# Complete Admin-to-User Workflow Guide

## 🏗️ System Setup & User Account Creation (Admin)

### **Phase 1: Admin Initial Setup**

#### **Step 1: Admin Login & System Access**
1. **Access the system**: Navigate to `http://localhost:5173/`
2. **Admin Login**: Use credentials `admin@cgm.com` / `AdminPass123!`
3. **Verify Admin Dashboard**: Confirm access to all administrative functions

#### **Step 2: Program Creation**
1. **Navigate to Programs**: Click "Programs" in admin dashboard
2. **Create New Program**:
   - **Program Name**: "Community Health Initiative - Mumbai"
   - **Location**: "Mumbai, Maharashtra, India"
   - **Target Population**: "Children under 5 years"
   - **Start Date**: Current date
   - **Description**: "WHO-standard growth monitoring for urban communities"
3. **Save Program**: Confirm program creation
4. **Repeat for additional programs** as needed

#### **Step 3: Healthcare Provider Account Creation**
1. **Navigate to User Management**: Click "Users" → "Add New User"
2. **Create Provider Account**:
   ```
   Role: Healthcare Provider
   Name: Dr. Priya Sharma
   Email: priya.sharma@healthcenter.mumbai
   Password: Provider123!
   Phone: +91-9876543001
   Facility: Mumbai Community Health Center
   Specialization: Pediatric Nutrition
   License Number: MH-MED-2024-001
   ```
3. **Assign to Program**: Link to "Community Health Initiative - Mumbai"
4. **Set Permissions**: Enable clinical assessment, referral management
5. **Send Welcome Email**: Provide login credentials and system access info

#### **Step 4: Supervisor Account Creation**
1. **Create Supervisor Account**:
   ```
   Role: Supervisor
   Name: Rajesh Kumar
   Email: rajesh.kumar@supervisor.mumbai
   Password: Supervisor123!
   Phone: +91-9876543002
   Region: Mumbai Metropolitan Area
   Programs Supervised: Community Health Initiative - Mumbai
   ```
2. **Set Oversight Permissions**: Enable CHW monitoring, data quality review
3. **Configure Reporting Access**: Grant access to program analytics

#### **Step 5: CHW Account Creation**
1. **Create Multiple CHW Accounts**:
   ```
   CHW 1:
   Role: Community Health Worker
   Name: Sunita Patil
   Email: sunita.patil@chw.mumbai
   Password: CHW123!
   Phone: +91-9876543003
   Community: Dharavi Community
   Supervisor: Rajesh Kumar
   Program: Community Health Initiative - Mumbai
   
   CHW 2:
   Role: Community Health Worker
   Name: Amit Desai
   Email: amit.desai@chw.mumbai
   Password: CHW123!
   Phone: +91-9876543004
   Community: Bandra East Community
   Supervisor: Rajesh Kumar
   Program: Community Health Initiative - Mumbai
   ```
2. **Assign Geographic Areas**: Define catchment areas for each CHW
3. **Set Data Collection Permissions**: Enable child registration, measurement recording

#### **Step 6: Sponsor Account Creation**
1. **Create Sponsor Account**:
   ```
   Role: Sponsor/Donor
   Name: UNICEF India Representative
   Email: unicef.india@sponsor.org
   Password: Sponsor123!
   Organization: UNICEF India
   Programs Funded: Community Health Initiative - Mumbai
   Access Level: Program Monitoring & Reporting
   ```
2. **Configure Reporting Access**: Enable impact assessment, financial tracking

---

## 👥 User Onboarding & Daily Workflows

### **Phase 2: Healthcare Provider Workflow**

#### **Provider Initial Setup**
1. **First Login**: Use `priya.sharma@healthcenter.mumbai` / `Provider123!`
2. **Complete Profile**: Add medical credentials, specializations
3. **Review Assigned Programs**: Confirm program assignments
4. **Set Notification Preferences**: Configure alert settings for referrals

#### **Daily Provider Responsibilities**

**Morning Routine (9:00 AM)**
1. **Login & Dashboard Review**:
   - Check overnight referrals from CHWs
   - Review critical cases requiring immediate attention
   - Check appointment schedule

2. **Referral Management**:
   - **Priority Cases**: Review children with severe malnutrition (Z-score < -3)
   - **Clinical Assessment**: 
     - Open child record (e.g., "Aarav Sharma")
     - Review complete measurement history
     - Analyze growth charts and trends
     - Check MUAC measurements and photos
   - **Treatment Planning**:
     - Add clinical notes: "Severe acute malnutrition confirmed. Recommend therapeutic feeding program."
     - Prescribe treatment protocol
     - Schedule follow-up visits
     - Update referral status to "Under Treatment"

3. **Patient Consultations**:
   - **In-Person Visits**: Examine referred children
   - **Growth Assessment**: Validate CHW measurements
   - **Parent Counseling**: Educate on nutrition and feeding practices
   - **Treatment Monitoring**: Adjust protocols based on progress

**Afternoon Tasks (2:00 PM)**
4. **Data Review & Quality Assurance**:
   - Review CHW measurement data for accuracy
   - Flag inconsistent or concerning measurements
   - Provide feedback to CHWs on data quality

5. **Case Documentation**:
   - Update treatment records
   - Document clinical outcomes
   - Record recovery progress
   - Generate discharge summaries

**End of Day (5:00 PM)**
6. **Reporting & Communication**:
   - Submit daily activity reports
   - Communicate with supervisors on critical cases
   - Plan next day's priorities

### **Phase 3: Supervisor Workflow**

#### **Supervisor Initial Setup**
1. **First Login**: Use `rajesh.kumar@supervisor.mumbai` / `Supervisor123!`
2. **Team Overview**: Review assigned CHWs and their performance metrics
3. **Program Familiarization**: Understand program goals and KPIs

#### **Daily Supervisor Responsibilities**

**Morning Management (8:00 AM)**
1. **Team Performance Dashboard**:
   - Review CHW activity from previous day
   - Check measurement completion rates
   - Identify CHWs needing support or training

2. **Data Quality Monitoring**:
   - **Accuracy Checks**: Review flagged measurements
   - **Completeness Review**: Ensure all required fields are filled
   - **Consistency Analysis**: Check for data anomalies
   - **Validation Process**: Approve or request corrections

3. **CHW Support & Guidance**:
   - **Performance Feedback**: Contact underperforming CHWs
   - **Technical Support**: Help with measurement techniques
   - **Training Needs**: Identify skill gaps and arrange training

**Midday Operations (12:00 PM)**
4. **Program Monitoring**:
   - **Coverage Analysis**: Ensure all target children are being monitored
   - **Outcome Tracking**: Monitor nutritional status improvements
   - **Alert Management**: Review and escalate critical cases

5. **Quality Assurance**:
   - **Field Visits**: Conduct random quality checks
   - **CHW Observations**: Observe measurement techniques
   - **Community Feedback**: Gather input from beneficiaries

**Evening Reporting (4:00 PM)**
6. **Analytics & Reporting**:
   - Generate weekly performance reports
   - Analyze program effectiveness metrics
   - Prepare updates for sponsors and administrators
   - Plan resource allocation and support activities

### **Phase 4: CHW Daily Workflow**

#### **CHW Initial Setup**
1. **First Login**: Use `sunita.patil@chw.mumbai` / `CHW123!`
2. **Community Mapping**: Review assigned households and children
3. **Equipment Check**: Ensure measurement tools are calibrated
4. **Training Completion**: Complete any required training modules

#### **Daily CHW Responsibilities**

**Morning Preparation (7:00 AM)**
1. **Daily Planning**:
   - Review scheduled visits for the day
   - Check children due for measurements
   - Plan route for efficient community coverage
   - Prepare measurement equipment

2. **Priority Case Review**:
   - Check alerts for children needing urgent follow-up
   - Review previous measurement notes
   - Prepare for difficult cases or referrals

**Field Work (8:00 AM - 4:00 PM)**
3. **Child Registration** (New Cases):
   - **Visit Household**: Meet with guardian/parent
   - **Child Information**:
     ```
     Name: Arjun Patel
     Date of Birth: 2022-06-15
     Gender: Male
     Guardian: Meera Patel
     Phone: +91-9876543100
     Address: Dharavi, Sector 5, Mumbai
     Program: Community Health Initiative - Mumbai
     ```
   - **Baseline Measurement**: Record initial height, weight, MUAC
   - **Photo Documentation**: Take standardized photos
   - **Parent Education**: Explain growth monitoring importance

4. **Regular Measurements** (Existing Children):
   - **Child Selection**: Visit "Aarav Sharma" for monthly check-up
   - **Measurement Process**:
     ```
     Height: 96.2 cm (improved from 95.5 cm)
     Weight: 14.8 kg (gained 0.6 kg)
     MUAC: 15.1 cm (improved from 14.8 cm)
     Notes: "Good appetite, active play, no illness reported"
     ```
   - **Growth Assessment**: Review calculated Z-scores
   - **Parent Counseling**: Discuss feeding practices and nutrition
   - **Next Visit**: Schedule follow-up appointment

5. **Critical Case Management**:
   - **Identify Severe Cases**: Child with MUAC < 11.5 cm
   - **Immediate Actions**:
     - Record detailed measurements
     - Take multiple photos
     - Document symptoms and concerns
     - Provide immediate nutrition counseling
   - **Referral Process**:
     - Create urgent referral to healthcare provider
     - Contact supervisor for guidance
     - Arrange transportation if needed
     - Follow up within 24 hours

**Evening Documentation (5:00 PM)**
6. **Data Entry & Reporting**:
   - Upload all measurements to system
   - Complete visit notes and observations
   - Update child status and alerts
   - Submit daily activity report
   - Plan next day's visits

### **Phase 5: Sponsor Monitoring Workflow**

#### **Sponsor Initial Setup**
1. **First Login**: Use `unicef.india@sponsor.org` / `Sponsor123!`
2. **Program Overview**: Review funded programs and objectives
3. **KPI Setup**: Define key performance indicators to monitor

#### **Weekly Sponsor Responsibilities**

**Program Impact Assessment**
1. **Dashboard Review**:
   - **Enrollment Numbers**: 37 children currently enrolled
   - **Coverage Metrics**: 95% of target population reached
   - **Nutritional Outcomes**: 78% normal status, 14% moderate malnutrition
   - **Recovery Rates**: 85% improvement in treated cases

2. **Financial Monitoring**:
   - **Budget Utilization**: Track spending against allocations
   - **Cost per Beneficiary**: Calculate program efficiency
   - **Resource Allocation**: Monitor equipment and supply usage

3. **Impact Reporting**:
   - **Before/After Analysis**: Compare baseline vs current status
   - **Success Stories**: Document recovery cases like "Aarav Sharma"
   - **Challenge Identification**: Highlight areas needing attention
   - **Recommendation Development**: Suggest program improvements

**Monthly Strategic Review**
4. **Program Effectiveness**:
   - **Outcome Analysis**: Measure against program objectives
   - **Geographic Coverage**: Ensure equitable service delivery
   - **Quality Indicators**: Review data accuracy and completeness
   - **Sustainability Planning**: Assess long-term viability

5. **Stakeholder Communication**:
   - **Donor Reports**: Prepare comprehensive impact reports
   - **Government Updates**: Share program outcomes with authorities
   - **Community Feedback**: Gather beneficiary satisfaction data
   - **Partnership Development**: Explore collaboration opportunities

---

## 🔄 Complete System Integration Flow

### **End-to-End Process Example**

**Day 1: Child Registration**
1. **CHW (Sunita)**: Registers new child "Diya Gupta" in Dharavi community
2. **System**: Creates child record, assigns to CHW and program
3. **Supervisor (Rajesh)**: Reviews new registration, approves enrollment
4. **Provider (Dr. Priya)**: Receives notification of new child in program

**Day 7: First Measurement**
1. **CHW (Sunita)**: Records baseline measurements for Diya
   - Height: 92.1 cm, Weight: 13.5 kg, MUAC: 14.5 cm
   - System calculates Z-scores: Normal nutritional status
2. **System**: Generates growth chart, sets next measurement reminder
3. **Supervisor (Rajesh)**: Reviews data quality, approves measurement

**Day 30: Follow-up Measurement**
1. **CHW (Sunita)**: Records follow-up measurements
   - Height: 93.2 cm, Weight: 13.8 kg, MUAC: 14.7 cm
   - Shows positive growth trend
2. **System**: Updates growth charts, confirms healthy progress
3. **All Users**: Can view updated growth trajectory

**Day 45: Concerning Measurement**
1. **CHW (Amit)**: Records concerning measurement for another child
   - MUAC: 11.2 cm (severe acute malnutrition)
2. **System**: Generates automatic alert and referral
3. **Provider (Dr. Priya)**: Receives urgent referral notification
4. **Supervisor (Rajesh)**: Monitors case escalation
5. **Sponsor (UNICEF)**: Tracks critical case in program metrics

**Day 46: Clinical Intervention**
1. **Provider (Dr. Priya)**: Examines referred child
2. **Treatment Plan**: Initiates therapeutic feeding program
3. **CHW (Amit)**: Receives treatment instructions for home support
4. **System**: Updates case status, schedules follow-up visits

**Day 60: Recovery Monitoring**
1. **CHW (Amit)**: Records improvement measurements
2. **Provider (Dr. Priya)**: Confirms recovery progress
3. **Supervisor (Rajesh)**: Documents successful intervention
4. **Sponsor (UNICEF)**: Records positive outcome in impact metrics

---

## 📊 Key Performance Indicators by User Type

### **CHW Performance Metrics**
- **Coverage**: % of assigned children measured monthly
- **Data Quality**: Accuracy and completeness of measurements
- **Timeliness**: Adherence to measurement schedules
- **Case Detection**: Number of malnutrition cases identified
- **Community Engagement**: Parent participation rates

### **Provider Performance Metrics**
- **Response Time**: Speed of referral processing
- **Treatment Success**: Recovery rates of treated children
- **Clinical Quality**: Accuracy of diagnoses and treatments
- **Documentation**: Completeness of medical records
- **Collaboration**: Effectiveness of CHW communication

### **Supervisor Performance Metrics**
- **Team Management**: CHW performance improvement
- **Data Quality**: Accuracy of supervised measurements
- **Program Coverage**: Geographic and demographic reach
- **Training Effectiveness**: Skill development outcomes
- **Problem Resolution**: Speed of issue resolution

### **Program Impact Metrics (Sponsor View)**
- **Nutritional Outcomes**: Improvement in Z-scores
- **Coverage Rates**: % of target population reached
- **Cost Effectiveness**: Cost per child per outcome
- **Sustainability**: Program continuation indicators
- **Community Impact**: Long-term health improvements

---

## 🎯 Success Criteria & Quality Assurance

### **System-Wide Quality Standards**
- **Data Accuracy**: >95% measurement accuracy
- **Timeliness**: Monthly measurements for all children
- **Coverage**: >90% of target population enrolled
- **Response Time**: <24 hours for critical case referrals
- **Recovery Rate**: >80% improvement in treated cases

### **User Training Requirements**
- **CHWs**: Measurement techniques, data entry, referral protocols
- **Providers**: Clinical assessment, treatment protocols, system usage
- **Supervisors**: Data analysis, quality assurance, team management
- **Sponsors**: Report interpretation, impact assessment, strategic planning

### **Continuous Improvement Process**
1. **Monthly Reviews**: Performance against KPIs
2. **Quarterly Training**: Skill updates and system enhancements
3. **Annual Evaluation**: Program effectiveness and impact assessment
4. **Feedback Integration**: User suggestions and system improvements

This comprehensive workflow ensures that every user type understands their role and responsibilities in the Child Growth Monitoring system, from initial admin setup to daily operations and long-term impact assessment.