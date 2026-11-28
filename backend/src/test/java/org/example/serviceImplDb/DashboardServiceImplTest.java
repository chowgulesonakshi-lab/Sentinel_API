package org.example.serviceImplDb;

import org.example.entity.Alerts;
import org.example.entity.ApiService;
import org.example.entity.AppUser;
import org.example.entity.Endpoint;
import org.example.entity.Metrics;
import org.example.entity.Project;
import org.example.repository.AlertsRepository;
import org.example.repository.ApiServiceRepository;
import org.example.repository.EndpointRepository;
import org.example.repository.MetricRepository;
import org.example.repository.ProjectRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DashboardServiceImplTest {
    @Mock
    private ProjectRepository projectRepository;

    @Mock
    private ApiServiceRepository apiServiceRepository;

    @Mock
    private EndpointRepository endpointRepository;

    @Mock
    private MetricRepository metricRepository;

    @Mock
    private AlertsRepository alertsRepository;

    private DashboardServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new DashboardServiceImpl(projectRepository, apiServiceRepository,
                endpointRepository, metricRepository, alertsRepository);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("sonakshi@example.com", "token", List.of()));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void usesEachEndpointsConfiguredSlowResponseThresholdForHealth() {
        AppUser owner = owner();
        Endpoint strictEndpoint = endpoint(1L, 500, owner, "Strict API");
        Endpoint standardEndpoint = endpoint(2L, 1000, owner, "Standard API");

        Metrics strictMetric = metric(strictEndpoint, 800);
        Metrics standardMetric = metric(standardEndpoint, 800);

        when(endpointRepository.findAll()).thenReturn(List.of(strictEndpoint, standardEndpoint));
        when(metricRepository.findTopByEndpoint_IdOrderByTimeStampDesc(1L))
                .thenReturn(Optional.of(strictMetric));
        when(metricRepository.findTopByEndpoint_IdOrderByTimeStampDesc(2L))
                .thenReturn(Optional.of(standardMetric));

        var health = service.getApiHealth();

        assertEquals("SLOW", health.get(0).getStatus());
        assertEquals("HEALTHY", health.get(1).getStatus());
    }

    @Test
    void returnsActiveAlertsNewestFirst() {
        AppUser owner = owner();
        Endpoint endpoint = endpoint(3L, 1000, owner, "Alerts API");
        Alerts older = alert(10L, endpoint, LocalDateTime.of(2026, 11, 28, 10, 0));
        Alerts newer = alert(11L, endpoint, LocalDateTime.of(2026, 11, 28, 11, 0));

        when(projectRepository.findAll()).thenReturn(List.of());
        when(apiServiceRepository.findAll()).thenReturn(List.of());
        when(endpointRepository.findAll()).thenReturn(List.of());
        when(metricRepository.findAll()).thenReturn(List.of());
        when(alertsRepository.findByResolvedFalse()).thenReturn(List.of(older, newer));

        var summary = service.getDashboardSummary();

        assertEquals(2, summary.getActiveAlerts());
        assertEquals(11L, summary.getAlerts().get(0).getId());
        assertEquals(10L, summary.getAlerts().get(1).getId());
    }

    private AppUser owner() {
        AppUser owner = new AppUser();
        owner.setEmail("sonakshi@example.com");
        return owner;
    }

    private Endpoint endpoint(Long id, Integer threshold, AppUser owner, String serviceName) {
        Project project = new Project();
        project.setOwner(owner);

        ApiService apiService = new ApiService();
        apiService.setName(serviceName);
        apiService.setProject(project);

        Endpoint endpoint = new Endpoint();
        endpoint.setId(id);
        endpoint.setSlowResponseThresholdMillis(threshold);
        endpoint.setApiService(apiService);
        return endpoint;
    }

    private Metrics metric(Endpoint endpoint, double responseTime) {
        Metrics metric = new Metrics();
        metric.setEndpoint(endpoint);
        metric.setResponseTime(responseTime);
        metric.setSuccess(true);
        metric.setStatus(Metrics.HealthStatus.UP);
        metric.setStatusCode(200);
        return metric;
    }

    private Alerts alert(Long id, Endpoint endpoint, LocalDateTime createdAt) {
        Alerts alert = new Alerts();
        alert.setId(id);
        alert.setEndpoint(endpoint);
        alert.setCreatedAt(createdAt);
        alert.setResolved(false);
        alert.setSeverity(Alerts.Severity.WARNING);
        return alert;
    }
}
