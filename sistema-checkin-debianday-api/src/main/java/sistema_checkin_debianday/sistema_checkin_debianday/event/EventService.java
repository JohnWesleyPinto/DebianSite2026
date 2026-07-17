package sistema_checkin_debianday.sistema_checkin_debianday.event;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import sistema_checkin_debianday.sistema_checkin_debianday.event.dto.EventRequestDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.event.dto.EventResponseDTO;
import sistema_checkin_debianday.sistema_checkin_debianday.event.mapper.EventMapper;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final EventMapper eventMapper;

    public List<EventResponseDTO> findAll() {
        return findAll(null);
    }

    public List<EventResponseDTO> findAll(String search) {
        List<Event> events = eventRepository.findByDeletedAtIsNull();
        if (search != null && !search.isBlank()) {
            String cleanSearch = search.toLowerCase().trim();
            events = events.stream()
                    .filter(e -> e.getTitle().toLowerCase().contains(cleanSearch)
                            || e.getDescription().toLowerCase().contains(cleanSearch)
                            || e.getLocation().toLowerCase().contains(cleanSearch))
                    .collect(Collectors.toList());
        }
        return events.stream()
                .map(eventMapper::toDto)
                .collect(Collectors.toList());
    }

    public Optional<EventResponseDTO> findById(Long id) {
        return eventRepository.findByIdAndDeletedAtIsNull(id).map(eventMapper::toDto);
    }

    @Transactional
    public EventResponseDTO save(EventRequestDTO dto) {
        Event event = eventMapper.toEntity(dto);
        Event savedEvent = eventRepository.save(event);
        return eventMapper.toDto(savedEvent);
    }

    @Transactional
    public EventResponseDTO update(Long id, EventRequestDTO dto) {
        return eventRepository.findByIdAndDeletedAtIsNull(id)
                .map(existingEvent -> {
                    eventMapper.updateEntityFromDto(dto, existingEvent);
                    Event savedEvent = eventRepository.save(existingEvent);
                    return eventMapper.toDto(savedEvent);
                })
                .orElse(null);
    }

    @Transactional
    public void deleteById(Long id) {
        eventRepository.findByIdAndDeletedAtIsNull(id).ifPresent(event -> {
            event.setDeletedAt(LocalDateTime.now());
            eventRepository.save(event);
        });
    }
}
