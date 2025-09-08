/**
 * Predictive Analytics System for Maintenance Planning
 * Advanced analytics for equipment failure prediction and maintenance optimization
 */

class PredictiveAnalytics {
    constructor() {
        this.reportData = [];
        this.predictions = {};
        this.charts = {};
        this.init();
    }

    async init() {
        await this.loadData();
        this.createAnalyticsDashboard();
        this.generatePredictions();
    }

    async loadData() {
        try {
            const response = await fetch('../admin/get_reports.php');
            const data = await response.json();
            this.reportData = data.success ? data.data : this.generateSampleData();
        } catch (error) {
            console.warn('Using sample data for analytics');
            this.reportData = this.generateSampleData();
        }
    }

    generateSampleData() {
        const sampleData = [];
        const types = ['power_outage', 'broken_pole', 'damaged_wire', 'safety_concern'];
        const priorities = ['low', 'medium', 'high', 'urgent'];
        
        for (let i = 0; i < 50; i++) {
            const date = new Date();
            date.setDate(date.getDate() - Math.random() * 365);
            
            sampleData.push({
                id: i + 1,
                issue_type: types[Math.floor(Math.random() * types.length)],
                priority: priorities[Math.floor(Math.random() * priorities.length)],
                created_at: date.toISOString(),
                latitude: 28.6 + (Math.random() - 0.5) * 0.2,
                longitude: 77.2 + (Math.random() - 0.5) * 0.2,
                status: Math.random() > 0.3 ? 'resolved' : 'reported'
            });
        }
        return sampleData;
    }

    generatePredictions() {
        // Failure Pattern Analysis
        this.predictions = {
            equipmentFailure: this.predictEquipmentFailure(),
            maintenanceSchedule: this.generateMaintenanceSchedule(),
            riskAreas: this.identifyRiskAreas(),
            costOptimization: this.calculateCostOptimization()
        };
    }

    predictEquipmentFailure() {
        const typeFrequency = {};
        const monthlyTrends = {};
        
        this.reportData.forEach(report => {
            const type = report.issue_type;
            const month = new Date(report.created_at).getMonth();
            
            typeFrequency[type] = (typeFrequency[type] || 0) + 1;
            monthlyTrends[month] = (monthlyTrends[month] || 0) + 1;
        });

        // Simple prediction algorithm
        const predictions = Object.keys(typeFrequency).map(type => ({
            type,
            frequency: typeFrequency[type],
            riskLevel: typeFrequency[type] > 5 ? 'high' : typeFrequency[type] > 2 ? 'medium' : 'low',
            nextFailureProbability: Math.min(typeFrequency[type] * 15, 95)
        }));

        return predictions.sort((a, b) => b.frequency - a.frequency);
    }

    generateMaintenanceSchedule() {
        const schedule = [];
        const currentDate = new Date();
        
        this.predictions.equipmentFailure.forEach(prediction => {
            if (prediction.riskLevel === 'high') {
                schedule.push({
                    type: prediction.type,
                    recommendedDate: new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000),
                    priority: 'urgent',
                    estimatedCost: Math.floor(Math.random() * 5000) + 1000
                });
            } else if (prediction.riskLevel === 'medium') {
                schedule.push({
                    type: prediction.type,
                    recommendedDate: new Date(currentDate.getTime() + 30 * 24 * 60 * 60 * 1000),
                    priority: 'medium',
                    estimatedCost: Math.floor(Math.random() * 3000) + 500
                });
            }
        });

        return schedule.sort((a, b) => new Date(a.recommendedDate) - new Date(b.recommendedDate));
    }

    identifyRiskAreas() {
        const areas = {};
        
        this.reportData.forEach(report => {
            if (report.latitude && report.longitude) {
                const gridKey = `${Math.floor(report.latitude * 100)}_${Math.floor(report.longitude * 100)}`;
                areas[gridKey] = (areas[gridKey] || 0) + 1;
            }
        });

        return Object.keys(areas)
            .map(key => ({
                gridKey: key,
                reportCount: areas[key],
                riskLevel: areas[key] > 5 ? 'high' : areas[key] > 2 ? 'medium' : 'low'
            }))
            .filter(area => area.riskLevel !== 'low')
            .sort((a, b) => b.reportCount - a.reportCount);
    }

    calculateCostOptimization() {
        const totalMaintenanceCost = this.predictions.maintenanceSchedule
            .reduce((sum, item) => sum + item.estimatedCost, 0);
        
        const preventiveSavings = totalMaintenanceCost * 0.3; // 30% savings with predictive maintenance
        
        return {
            currentCost: totalMaintenanceCost,
            predictiveCost: totalMaintenanceCost - preventiveSavings,
            savings: preventiveSavings,
            roi: ((preventiveSavings / totalMaintenanceCost) * 100).toFixed(1)
        };
    }

    createAnalyticsDashboard() {
        const container = document.getElementById('section-analytics');
        if (!container) return;

        container.innerHTML = `
            <div class="row mb-4">
                <div class="col-12">
                    <div class="card">
                        <div class="card-header">
                            <h5><i class="fas fa-chart-line me-2"></i>Predictive Analytics Dashboard</h5>
                        </div>
                        <div class="card-body">
                            <div class="row">
                                <div class="col-lg-6 mb-3">
                                    <canvas id="failurePredictionChart"></canvas>
                                </div>
                                <div class="col-lg-6 mb-3">
                                    <canvas id="maintenanceScheduleChart"></canvas>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="row">
                <div class="col-lg-8">
                    <div class="card">
                        <div class="card-header">
                            <h6>Maintenance Schedule</h6>
                        </div>
                        <div class="card-body">
                            <div id="maintenanceTable"></div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-4">
                    <div class="card">
                        <div class="card-header">
                            <h6>Cost Optimization</h6>
                        </div>
                        <div class="card-body">
                            <div id="costOptimization"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        this.renderCharts();
        this.renderMaintenanceTable();
        this.renderCostOptimization();
    }

    renderCharts() {
        // Failure Prediction Chart
        const ctx1 = document.getElementById('failurePredictionChart');
        if (ctx1) {
            this.charts.failurePrediction = new Chart(ctx1, {
                type: 'bar',
                data: {
                    labels: this.predictions.equipmentFailure.map(p => p.type.replace('_', ' ')),
                    datasets: [{
                        label: 'Failure Probability (%)',
                        data: this.predictions.equipmentFailure.map(p => p.nextFailureProbability),
                        backgroundColor: ['#ee6c4d', '#3d5a80', '#98c1d9', '#293241']
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { title: { display: true, text: 'Equipment Failure Predictions' } }
                }
            });
        }

        // Maintenance Schedule Chart
        const ctx2 = document.getElementById('maintenanceScheduleChart');
        if (ctx2) {
            const scheduleData = this.predictions.maintenanceSchedule.reduce((acc, item) => {
                const month = new Date(item.recommendedDate).toLocaleDateString('en', { month: 'short' });
                acc[month] = (acc[month] || 0) + 1;
                return acc;
            }, {});

            this.charts.maintenanceSchedule = new Chart(ctx2, {
                type: 'line',
                data: {
                    labels: Object.keys(scheduleData),
                    datasets: [{
                        label: 'Scheduled Maintenance',
                        data: Object.values(scheduleData),
                        borderColor: '#3d5a80',
                        tension: 0.1
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { title: { display: true, text: 'Maintenance Schedule Timeline' } }
                }
            });
        }
    }

    renderMaintenanceTable() {
        const container = document.getElementById('maintenanceTable');
        if (!container) return;

        const tableHTML = `
            <div class="table-responsive">
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>Equipment Type</th>
                            <th>Recommended Date</th>
                            <th>Priority</th>
                            <th>Estimated Cost</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${this.predictions.maintenanceSchedule.map(item => `
                            <tr>
                                <td>${item.type.replace('_', ' ')}</td>
                                <td>${new Date(item.recommendedDate).toLocaleDateString()}</td>
                                <td><span class="badge bg-${item.priority === 'urgent' ? 'danger' : 'warning'}">${item.priority}</span></td>
                                <td>₹${item.estimatedCost.toLocaleString()}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        container.innerHTML = tableHTML;
    }

    renderCostOptimization() {
        const container = document.getElementById('costOptimization');
        if (!container) return;

        const cost = this.predictions.costOptimization;
        container.innerHTML = `
            <div class="text-center">
                <h4 class="text-success">₹${cost.savings.toLocaleString()}</h4>
                <p class="text-muted">Potential Annual Savings</p>
                <div class="progress mb-3">
                    <div class="progress-bar bg-success" style="width: ${cost.roi}%"></div>
                </div>
                <p><strong>ROI: ${cost.roi}%</strong></p>
                <hr>
                <small class="text-muted">
                    Current Cost: ₹${cost.currentCost.toLocaleString()}<br>
                    Predictive Cost: ₹${cost.predictiveCost.toLocaleString()}
                </small>
            </div>
        `;
    }

    exportAnalytics() {
        const data = {
            predictions: this.predictions,
            reportData: this.reportData,
            generatedAt: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `predictive-analytics-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Initialize Predictive Analytics
let analyticsManager;

if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        analyticsManager = new PredictiveAnalytics();
        window.analyticsManager = analyticsManager;
    });
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PredictiveAnalytics;
}