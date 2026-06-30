package com.medlink.dto;

import java.util.List;

public class StatsResponse {
    private long totalDonations;
    private long activeListings;
    private long medicineRequests;
    private long purchasedMedicines;
    private List<String> recentActivity;

    // Admin dashboard specific stats
    private long totalUsers;
    private long pendingListings;

    public StatsResponse() {
    }

    public StatsResponse(long totalDonations, long activeListings, long medicineRequests, long purchasedMedicines, List<String> recentActivity) {
        this.totalDonations = totalDonations;
        this.activeListings = activeListings;
        this.medicineRequests = medicineRequests;
        this.purchasedMedicines = purchasedMedicines;
        this.recentActivity = recentActivity;
    }

    // Getters and Setters
    public long getTotalDonations() {
        return totalDonations;
    }

    public void setTotalDonations(long totalDonations) {
        this.totalDonations = totalDonations;
    }

    public long getActiveListings() {
        return activeListings;
    }

    public void setActiveListings(long activeListings) {
        this.activeListings = activeListings;
    }

    public long getMedicineRequests() {
        return medicineRequests;
    }

    public void setMedicineRequests(long medicineRequests) {
        this.medicineRequests = medicineRequests;
    }

    public long getPurchasedMedicines() {
        return purchasedMedicines;
    }

    public void setPurchasedMedicines(long purchasedMedicines) {
        this.purchasedMedicines = purchasedMedicines;
    }

    public List<String> getRecentActivity() {
        return recentActivity;
    }

    public void setRecentActivity(List<String> recentActivity) {
        this.recentActivity = recentActivity;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getPendingListings() {
        return pendingListings;
    }

    public void setPendingListings(long pendingListings) {
        this.pendingListings = pendingListings;
    }
}
