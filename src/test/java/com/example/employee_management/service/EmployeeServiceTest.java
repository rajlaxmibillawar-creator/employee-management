package com.example.employee_management.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.employee_management.entity.Employee;
import com.example.employee_management.repository.EmployeeRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

    @Mock
    private EmployeeRepository repository;

    @InjectMocks
    private EmployeeService service;

    private Employee employee() {
        Employee e = new Employee();
        e.setName("Asha");
        e.setEmail("asha@example.com");
        return e;
    }

    @Test
    void addsEmployeeWithNewEmail() {
        Employee e = employee();
        when(repository.existsByEmail(e.getEmail())).thenReturn(false);
        when(repository.save(e)).thenReturn(e);

        assertEquals(e, service.addEmployee(e));
    }

    @Test
    void rejectsDuplicateEmail() {
        Employee e = employee();
        when(repository.existsByEmail(e.getEmail())).thenReturn(true);

        ResponseStatusException ex =
                assertThrows(ResponseStatusException.class, () -> service.addEmployee(e));

        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void throwsNotFoundForUnknownId() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException ex =
                assertThrows(ResponseStatusException.class, () -> service.getEmployeeById(99L));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatusCode());
    }

    @Test
    void deletesExistingEmployee() {
        Employee e = employee();
        when(repository.findById(1L)).thenReturn(Optional.of(e));

        service.deleteEmployee(1L);

        verify(repository).delete(e);
    }
}
