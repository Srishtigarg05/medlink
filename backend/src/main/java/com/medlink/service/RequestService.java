package com.medlink.service;

import com.medlink.dto.MedicineRequestDto;
import com.medlink.exception.BadRequestException;
import com.medlink.exception.ResourceNotFoundException;
import com.medlink.model.MedicineRequest;
import com.medlink.model.User;
import com.medlink.repository.MedicineRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RequestService {

    @Autowired
    private MedicineRequestRepository requestRepository;

    @Autowired
    private NotificationService notificationService;

    public List<MedicineRequest> getAllRequests() {
        return requestRepository.findAll();
    }

    public List<MedicineRequest> getRequestsByRequester(User requester) {
        return requestRepository.findAllByRequester(requester);
    }

    public MedicineRequest getRequestById(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medicine request not found with id: " + id));
    }

    @Transactional
    public MedicineRequest createRequest(MedicineRequestDto dto, User requester) {
        MedicineRequest request = new MedicineRequest();
        request.setName(dto.getName());
        request.setQuantity(dto.getQuantity());
        request.setDescription(dto.getDescription());
        request.setCity(dto.getCity());
        request.setContactInfo(dto.getContactInfo());
        request.setRequester(requester);
        request.setStatus("PENDING");

        return requestRepository.save(request);
    }

    @Transactional
    public MedicineRequest updateRequestStatus(Long id, String status, User user) {
        MedicineRequest request = getRequestById(id);

        // Security check: Only requester or admin can edit
        if (!user.getRole().equals("ADMIN") && !request.getRequester().getId().equals(user.getId()) && !status.equals("FULFILLED")) {
            throw new BadRequestException("You do not have permission to modify this request.");
        }

        if (!status.equals("PENDING") && !status.equals("FULFILLED") && !status.equals("CANCELLED")) {
            throw new BadRequestException("Invalid status: Use PENDING, FULFILLED, or CANCELLED.");
        }

        // If another user fulfills it, trigger notify
        if (status.equals("FULFILLED") && !request.getRequester().getId().equals(user.getId())) {
            notificationService.sendNotification(
                    request.getRequester(),
                    "Your medicine request for '" + request.getName() + "' was marked as fulfilled by user: " + user.getName(),
                    "REQUEST_ACCEPTED"
            );
        }

        request.setStatus(status);
        return requestRepository.save(request);
    }

    @Transactional
    public void deleteRequest(Long id, User user) {
        MedicineRequest request = getRequestById(id);

        if (!user.getRole().equals("ADMIN") && !request.getRequester().getId().equals(user.getId())) {
            throw new BadRequestException("You do not have permission to delete this request.");
        }

        requestRepository.delete(request);
    }
}
