package org.example.serviceImplDb;

import org.example.entity.ApiService;
import org.example.entity.AppUser;
import org.example.entity.Endpoint;
import org.example.entity.Metrics;
import org.example.entity.Project;
import org.example.repository.MetricRepository;
import org.example.service.anomaly.AnomalyDetectionService;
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

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MetricsServiceImplTest {
    @Mock
    private MetricRepository metricRepository;

    @Mock
    private AnomalyDetectionService anomalyDetectionService;

    private MetricsServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new MetricsServiceImpl(metricRepository, anomalyDetectionService);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("sonakshi@example.com", "token", List.of()));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void countsOnlyLatestSuccessfulMetricsAboveEachEndpointsConfiguredThreshold() {
        AppUser owner = new AppUser();
        owner.setEmail("sonakshi@example.com");

        Endpoint lowerThreshold = endpoint(1L, 500, owner);
        Endpoint defaultThreshold = endpoint(2L, null, owner);
        Endpoint higherThreshold = endpoint(3L, 2000, owner);
        Endpoint downEndpoint = endpoint(4L, 500, owner);

        Metrics oldSlowCheck = metric(lowerThreshold, 1200, true, Metrics.HealthStatus.UP,
                LocalDateTime.of(2026, 11, 28, 10, 0));
        Metrics latestBelowThreshold = metric(lowerThreshold, 450, true, Metrics.HealthStatus.UP,
                LocalDateTime.of(2026, 11, 28, 10, 1));
        Metrics defaultThresholdSlow = metric(defaultThreshold, 1100, true, Metrics.HealthStatus.UP,
                LocalDateTime.of(2026, 11, 28, 10, 2));
        Metrics belowHigherThreshold = metric(higherThreshold, 1900, true, Metrics.HealthStatus.UP,
                LocalDateTime.of(2026, 11, 28, 10, 3));
        Metrics failedCheck = metric(downEndpoint, 800, false, Metrics.HealthStatus.DOWN,
                LocalDateTime.of(2026, 11, 28, 10, 4));

        when(metricRepository.findAll()).thenReturn(List.of(
                oldSlowCheck, latestBelowThreshold, defaultThresholdSlow,
                belowHigherThreshold, failedCheck));

        assertEquals(1, service.getSlowApisCount());
    }

    @Test
    void countsLatestMetricWhenItExceedsItsOwnEndpointThreshold() {
        AppUser owner = new AppUser();
        owner.setEmail("sonakshi@example.com");

        Endpoint endpoint = endpoint(5L, 500, owner);
        Metrics latestMetric = metric(endpoint, 750, true, Metrics.HealthStatus.UP,
                LocalDateTime.of(2026, 11, 28, 11, 0));

        when(metricRepository.findAll()).thenReturn(List.of(latestMetric));

        assertEquals(1, service.getSlowApisCount());
    }

    private Endpoint endpoint(Long id, Integer threshold, AppUser owner) {
        Project project = new Project();
        project.setOwner(owner);

        ApiService apiService = new ApiService();
        apiService.setProject(project);

        Endpoint endpoint = new Endpoint();
        endpoint.setId(id);
        endpoint.setSlowResponseThresholdMillis(threshold);
        endpoint.setApiService(apiService);
        return endpoint;
    }

    private Metrics metric(Endpoint endpoint, double responseTime, boolean success,
                           Metrics.HealthStatus status, LocalDateTime timestamp) {
        Metrics metric = new Metrics();
        metric.setEndpoint(endpoint);
        metric.setResponseTime(responseTime);
        metric.setSuccess(success);
        metric.setStatus(status);
        metric.setTimeStamp(timestamp);
        return metric;
    }
}
