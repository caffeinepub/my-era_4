import BlobStorageMixin "blob-storage/Mixin";
import Principal "mo:core/Principal";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Text "mo:core/Text";

actor {
    include BlobStorageMixin();

    type Session = {
        id : Text;
        category : Text;
        startTime : Int;
        endTime : Int;
        durationSeconds : Nat;
        owner : Principal;
    };

    type Habit = {
        id : Text;
        name : Text;
        createdAt : Int;
        owner : Principal;
    };

    type HabitEntry = {
        habitId : Text;
        date : Text;
        status : Text;
        owner : Principal;
    };

    type VisionItem = {
        id : Text;
        itemType : Text;
        content : Text;
        x : Float;
        y : Float;
        width : Float;
        height : Float;
        zIndex : Int;
        owner : Principal;
    };

    type LevelBatch = {
        batchNumber : Nat;
        completedAt : Int;
        totalHours : Float;
        owner : Principal;
    };

    var sessions : [Session] = [];
    var habits : [Habit] = [];
    var habitEntries : [HabitEntry] = [];
    var visionItems : [VisionItem] = [];
    var levelBatches : [LevelBatch] = [];
    var dailyGoals : [(Principal, Float)] = [];
    var themes : [(Principal, Text)] = [];

    public shared ({ caller }) func addSession(id : Text, category : Text, startTime : Int, endTime : Int, durationSeconds : Nat) : async () {
        let session : Session = { id; category; startTime; endTime; durationSeconds; owner = caller };
        sessions := sessions.concat([session])
    };

    public shared query ({ caller }) func getSessions() : async [Session] {
        sessions.filter(func(s : Session) : Bool { Principal.equal(s.owner, caller) })
    };

    public shared query ({ caller }) func getSessionsByCategory(category : Text) : async [Session] {
        sessions.filter(func(s : Session) : Bool {
            Principal.equal(s.owner, caller) and s.category == category
        })
    };

    public shared ({ caller }) func addHabit(id : Text, name : Text, createdAt : Int) : async () {
        let habit : Habit = { id; name; createdAt; owner = caller };
        habits := habits.concat([habit])
    };

    public shared ({ caller }) func deleteHabit(id : Text) : async () {
        habits := habits.filter(func(h : Habit) : Bool {
            not (Principal.equal(h.owner, caller) and h.id == id)
        })
    };

    public shared query ({ caller }) func getHabits() : async [Habit] {
        habits.filter(func(h : Habit) : Bool { Principal.equal(h.owner, caller) })
    };

    public shared ({ caller }) func setHabitEntry(habitId : Text, date : Text, status : Text) : async () {
        habitEntries := habitEntries.filter(func(e : HabitEntry) : Bool {
            not (Principal.equal(e.owner, caller) and e.habitId == habitId and e.date == date)
        });
        let entry : HabitEntry = { habitId; date; status; owner = caller };
        habitEntries := habitEntries.concat([entry])
    };

    public shared query ({ caller }) func getHabitEntries() : async [HabitEntry] {
        habitEntries.filter(func(e : HabitEntry) : Bool { Principal.equal(e.owner, caller) })
    };

    public shared ({ caller }) func setDailyGoal(hours : Float) : async () {
        dailyGoals := dailyGoals.filter(func(pair : (Principal, Float)) : Bool {
            not Principal.equal(pair.0, caller)
        });
        dailyGoals := dailyGoals.concat([(caller, hours)])
    };

    public shared query ({ caller }) func getDailyGoal() : async Float {
        var goal : Float = 8.0;
        for (pair in dailyGoals.vals()) {
            if (Principal.equal(pair.0, caller)) { goal := pair.1 }
        };
        goal
    };

    public shared ({ caller }) func addVisionItem(id : Text, itemType : Text, content : Text, x : Float, y : Float, width : Float, height : Float, zIndex : Int) : async () {
        let item : VisionItem = { id; itemType; content; x; y; width; height; zIndex; owner = caller };
        visionItems := visionItems.concat([item])
    };

    public shared ({ caller }) func updateVisionItem(id : Text, x : Float, y : Float, width : Float, height : Float, zIndex : Int) : async () {
        visionItems := visionItems.map(func(item : VisionItem) : VisionItem {
            if (Principal.equal(item.owner, caller) and item.id == id) {
                { id = item.id; itemType = item.itemType; content = item.content; x; y; width; height; zIndex; owner = caller }
            } else {
                item
            }
        })
    };

    public shared ({ caller }) func deleteVisionItem(id : Text) : async () {
        visionItems := visionItems.filter(func(item : VisionItem) : Bool {
            not (Principal.equal(item.owner, caller) and item.id == id)
        })
    };

    public shared query ({ caller }) func getVisionItems() : async [VisionItem] {
        visionItems.filter(func(item : VisionItem) : Bool { Principal.equal(item.owner, caller) })
    };

    public shared ({ caller }) func addLevelBatch(batchNumber : Nat, completedAt : Int, totalHours : Float) : async () {
        let batch : LevelBatch = { batchNumber; completedAt; totalHours; owner = caller };
        levelBatches := levelBatches.concat([batch])
    };

    public shared query ({ caller }) func getLevelBatches() : async [LevelBatch] {
        levelBatches.filter(func(b : LevelBatch) : Bool { Principal.equal(b.owner, caller) })
    };

    public shared ({ caller }) func setTheme(theme : Text) : async () {
        themes := themes.filter(func(pair : (Principal, Text)) : Bool {
            not Principal.equal(pair.0, caller)
        });
        themes := themes.concat([(caller, theme)])
    };

    public shared query ({ caller }) func getTheme() : async Text {
        var theme : Text = "light";
        for (pair in themes.vals()) {
            if (Principal.equal(pair.0, caller)) { theme := pair.1 }
        };
        theme
    }
}
