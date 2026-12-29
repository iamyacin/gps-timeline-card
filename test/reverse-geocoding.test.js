import {beforeEach, expect, test} from "vitest";
import {resolveStaySegments} from "../src/reverse-geocoding.js";

const START = 1_000_000;

function state(time, value, attributes = {}) {
    return {lu: time, s: value, a: attributes};
}

function stayPlace(states) {
    const segment = {
        type: "stay", zoneName: null, center: {lat: 1, lon: 1},
        start: START * 1000, end: (START + 60) * 1000,
    };
    const children = Object.fromEntries(
        ["place_name", "street", "street_number", "postal_code", "city"]
            .map((key) => [key, states[key] ? [states[key]] : []]),
    );
    resolveStaySegments([segment], states.place ? [states.place] : [], children, null, () => undefined);
    return segment;
}

beforeEach(() => {
    localStorage.clear();
});

test("uses place_name before the main Places sensor and city", () => {
    const segment = stayPlace({
        place_name: state(START, "Starbucks"),
        place: state(START, "Berlin"),
        city: state(START, "Berlin"),
        street: state(START, "Main Street"),
        street_number: state(START, "12"),
        postal_code: state(START, "10115"),
    });

    expect(segment.placeName).toBe("Starbucks");
    expect(segment.placeAddress).toBe("Main Street 12, 10115 Berlin");
});

test("uses a readable main Places sensor state when place_name is unknown", () => {
    const segment = stayPlace({
        place_name: state(START, "unknown"),
        place: state(START, "Café X, Main Street"),
        city: state(START, "Berlin"),
    });

    expect(segment.placeName).toBe("Café X, Main Street");
});

test("falls back to city when place_name is unknown and the main state is raw display options", () => {
    const segment = stayPlace({
        place_name: state(START, "unknown"),
        place: state(START, "not_home, house, 13, Beatrixstraat"),
        city: state(START, "Berlin"),
    });

    expect(segment.placeName).toBe("Berlin");
});

test("falls back to city when the configured Places entity is the place_name child", () => {
    const segment = stayPlace({
        place_name: state(START, "unknown"),
        place: state(START, "unknown"),
        city: state(START, "Berlin"),
    });

    expect(segment.placeName).toBe("Berlin");
});

test("keeps Places v2 place_name attributes on the main sensor", () => {
    const segment = stayPlace({
        place: state(START, "ignored", {
            place_name: "Starbucks", street: "Main Street", street_number: "12", city: "Berlin",
        }),
    });

    expect(segment.placeName).toBe("Starbucks");
});
