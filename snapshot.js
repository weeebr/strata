const worth = 700, held = 3, every = 10, room = 26e6

const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())

const turnOf = (command) => +command.split(' ').at(-4)

const thinned = (rows) => {
  const gone = []
  for (;;) {
    let total = 0, least = Infinity, pick = null
    rows.forEach((row, at) => row.marks.forEach(([count, size], i) => {
      total += size
      if (!at && i === row.marks.length - 1) return
      const gap = (row.marks[i + 1]?.[0] ?? count) - (row.marks[i - 1]?.[0] ?? 0)
      const loss = gap / (row.marks.at(-1)[0] - count + 1) / (at ? 8 : 1)
      if (loss < least) [least, pick] = [loss, { row, i }]
    }))
    if (total <= room || !pick) return gone
    gone.push(`mark:${pick.row.id}:${pick.row.marks.splice(pick.i, 1)[0][0]}`)
  }
}

export const createSnapshots = (store, open) => {
  let writing = Promise.resolve()
  const later = (work) => writing = writing.then(work).catch((error) => console.warn('The game state was not kept:', error.message))
  const packed = async (count, last, image) => ({ count, last, data: await through(image, new CompressionStream('gzip')) })
  const marks = async () => await store.get('files', 'spread') ?? []
  const unmark = async ({ id, marks }) => {
    for (const [count] of marks) await store.del('files', `mark:${id}:${count}`)
  }
  return {
    mark(run, engine, count) {
      const last = run.commands[count - 1], turn = turnOf(last)
      if (turn % every || count < 2 || turnOf(run.commands[count - 2]) === turn) return
      const id = run.id, image = engine.image()
      return later(async () => {
        const row = await packed(count, last, image)
        const all = await marks(), mine = all.find((other) => other.id === id) ?? { id, marks: [] }
        mine.marks = [...mine.marks.filter(([other]) => other !== count), [count, row.data.length]].sort((a, b) => a[0] - b[0])
        const rows = [mine, ...all.filter((other) => other.id !== id)]
        for (const old of rows.splice(held)) await unmark(old)
        for (const place of thinned(rows)) await store.del('files', place)
        await store.put('files', `mark:${id}:${count}`, row)
        await store.put('files', 'spread', rows)
      })
    },
    keep(run) {
      if (!(run.spent >= worth)) return
      run.spent = 0
      const last = run.commands.at(-1), id = run.id, count = run.commands.length, image = run.engine.image()
      later(async () => {
        await store.put('files', `state:${id}`, await packed(count, last, image))
        const ids = [id, ...(await store.get('files', 'states') ?? []).filter((other) => other !== id)]
        for (const old of ids.slice(held)) await store.del('files', `state:${old}`)
        await store.put('files', 'states', ids.slice(0, held))
      })
    },
    async restore(run) {
      await writing
      const ids = [run.id, run.setup.from?.run], kept = (await marks()).filter((row) => ids.includes(row.id))
      const places = [`state:${run.id}`, ...kept.flatMap(({ id, marks }) => marks.filter(([count]) => count <= run.commands.length).reverse().map(([count]) => `mark:${id}:${count}`))]
      let row
      for (const place of places) {
        const found = await store.get('files', place)
        if (found && run.commands[found.count - 1] === found.last && !(row?.count >= found.count)) row = found
      }
      if (!row) return null
      try {
        const engine = await open()
        engine.restore((await through(row.data, new DecompressionStream('gzip'))).buffer)
        const state = JSON.parse(await engine.line('full')), words = row.last.split(' ')
        if (state.turn !== +words.at(-4) || state.hash !== words.at(-3)) return null
        return { engine, count: row.count }
      } catch (error) {
        console.warn('The kept game state could not be read:', error.message)
        return null
      }
    },
    drop: (id) => later(async () => {
      await store.del('files', `state:${id}`)
      const all = await marks(), mine = all.find((row) => row.id === id)
      if (!mine) return
      await unmark(mine)
      await store.put('files', 'spread', all.filter((row) => row !== mine))
    }),
    clear: () => later(() => store.del('files', IDBKeyRange.bound('mark:', 'states\uffff'))),
  }
}
