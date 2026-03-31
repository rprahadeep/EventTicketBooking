def generate_seat_numbers(total_seats: int) -> list[str]:
    return [f"{chr(65 + index // 10)}{(index % 10) + 1}" for index in range(total_seats)]
